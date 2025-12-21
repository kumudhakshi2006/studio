'use server';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { initializeApp, getApps, type FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';


import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { z } from 'zod';
import type { UserProfile } from '@/lib/types';
import { revalidatePath } from 'next/cache';
import { predictBinFillLevel } from '@/ai/flows/predict-bin-fill-level';
import { summarizeContactFormMessages as summarizeMessagesFlow } from '@/ai/flows/summarize-contact-form-messages';

function initializeFirebaseServer(options: FirebaseOptions) {
    const apps = getApps();
    if (!options.apiKey) {
        throw new Error('Missing NEXT_PUBLIC_FIREBASE_API_KEY environment variable');
    }
    const app = apps.length > 0 ? apps[0] : initializeApp(options);
    const auth = getAuth(app);
    const firestore = getFirestore(app);
    return { app, auth, firestore };
}


// Auth Actions
const signUpSchema = z.object({
  displayName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function handleSignUp(config: FirebaseOptions, values: z.infer<typeof signUpSchema>) {
    const { auth, firestore } = initializeFirebaseServer(config);
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
    const user = userCredential.user;
    await updateProfile(user, { displayName: values.displayName });

    // Create user profile in Firestore
    const userProfile: UserProfile = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      role: 'user', // Default role
    };
    await setDoc(doc(firestore, 'users', user.uid), userProfile);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function handleSignIn(config: FirebaseOptions, values: z.infer<typeof signInSchema>) {
  const { auth } = initializeFirebaseServer(config);
  try {
    await signInWithEmailAndPassword(auth, values.email, values.password);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function handleSignOut(config: FirebaseOptions) {
  const { auth } = initializeFirebaseServer(config);
  try {
    await firebaseSignOut(auth);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Contact Form Action
const contactFormSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  message: z.string().min(10),
});

export async function handleContactFormSubmission(config: FirebaseOptions, values: z.infer<typeof contactFormSchema>) {
  const { firestore } = initializeFirebaseServer(config);
  try {
    await addDoc(collection(firestore, 'contactMessages'), {
      ...values,
      createdAt: serverTimestamp(),
    });
    revalidatePath('/admin');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: 'Failed to send message.' };
  }
}


const binSchema = z.object({
  id: z.string().min(3),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  wasteLevel: z.coerce.number().min(0).max(100),
  status: z.enum(['Empty', 'Half', 'Full']),
});


export async function handleAddBin(config: FirebaseOptions, values: z.infer<typeof binSchema>) {
  const { firestore } = initializeFirebaseServer(config);
  try {
    const { id, ...binData } = values;
    await setDoc(doc(firestore, 'bins', id), {
      location: { lat: binData.lat, lng: binData.lng },
      wasteLevel: binData.wasteLevel,
      status: binData.status,
      lastUpdated: serverTimestamp(),
    });
    revalidatePath('/admin');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: 'Failed to add bin.' };
  }
}

export async function handleUpdateBin(config: FirebaseOptions, values: z.infer<typeof binSchema>) {
  const { firestore } = initializeFirebaseServer(config);
  try {
    const { id, ...binData } = values;
    const binRef = doc(firestore, 'bins', id);
    await updateDoc(binRef, {
      location: { lat: binData.lat, lng: binData.lng },
      wasteLevel: binData.wasteLevel,
      status: binData.status,
      lastUpdated: serverTimestamp(),
    });
    revalidatePath('/admin');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: 'Failed to update bin.' };
  }
}

export async function handleDeleteBin(config: FirebaseOptions, id: string) {
  const { firestore } = initializeFirebaseServer(config);
  try {
    await deleteDoc(doc(firestore, 'bins', id));
    revalidatePath('/admin');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: 'Failed to delete bin.' };
  }
}

// AI Actions

const predictBinFillLevelSchema = z.object({
    binId: z.string().nonempty(),
    predictionHorizonDays: z.coerce.number().min(1).max(30),
});

type PredictionResult = { day: string; level: number; range: [number, number] };


export async function handlePredictBinFillLevel(values: z.infer<typeof predictBinFillLevelSchema>)
: Promise<{ success: boolean; data?: PredictionResult[]; error?: string }> {
    try {
        // In a real application, historicalData and externalFactors would be fetched from a database
        // or a dedicated time-series service. For this student project, we use mock data.
        const mockHistoricalData = "day,level\n-10,20\n-9,25\n-8,30\n-7,35\n-6,40\n-5,45\n-4,50\n-3,55\n-2,60\n-1,65";
        const mockExternalFactors = "day,event\n-7,holiday\n-2,local_event";

        const result = await predictBinFillLevel({
            ...values,
            historicalData: mockHistoricalData,
            externalFactors: mockExternalFactors,
        });
        
        const levels = result.predictedFillLevels.split(',').map(s => parseInt(s.replace('%', '')));
        const intervals = result.confidenceIntervals.split(',').map(s => s.replace('%', '').split('-').map(n => parseInt(n)));

        const data: PredictionResult[] = levels.map((level, i) => ({
            day: `Day ${i + 1}`,
            level,
            range: intervals[i] as [number, number]
        }));
        
        return { success: true, data };
    } catch (error: any) {
        return { success: false, error: 'AI prediction failed. ' + error.message };
    }
}


export async function summarizeContactMessages(messages: string[])
: Promise<{ success: boolean; summary?: string; error?: string }> {
    try {
        if (messages.length === 0) {
            return { success: false, error: "No messages to summarize." };
        }
        const result = await summarizeMessagesFlow({ messages });
        return { success: true, summary: result.summary };
    } catch (error: any) {
        return { success: false, error: 'AI summarization failed. ' + error.message };
    }
}
