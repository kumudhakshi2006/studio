'use server';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
  query,
  orderBy,
} from 'firebase/firestore';
import { z } from 'zod';
import type { Bin, ContactMessage, UserProfile } from '@/lib/types';
import { revalidatePath } from 'next/cache';
import { predictBinFillLevel } from '@/ai/flows/predict-bin-fill-level';
import { summarizeContactFormMessages as summarizeMessagesFlow } from '@/ai/flows/summarize-contact-form-messages';

// Auth Actions
const signUpSchema = z.object({
  displayName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function handleSignUp(values: z.infer<typeof signUpSchema>) {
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
    await setDoc(doc(db, 'users', user.uid), userProfile);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function handleSignIn(values: z.infer<typeof signInSchema>) {
  try {
    await signInWithEmailAndPassword(auth, values.email, values.password);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function handleSignOut() {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getCurrentUser(): Promise<UserProfile | null> {
    const user = auth.currentUser;
    if (!user) return null;

    const userDocRef = doc(db, 'users', user.uid);
    const docSnap = await getDoc(userDocRef);

    if (docSnap.exists()) {
        return docSnap.data() as UserProfile;
    }
    return null;
}

// Contact Form Action
const contactFormSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  message: z.string().min(10),
});

export async function handleContactFormSubmission(values: z.infer<typeof contactFormSchema>) {
  try {
    await addDoc(collection(db, 'contactMessages'), {
      ...values,
      createdAt: serverTimestamp(),
    });
    revalidatePath('/admin');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: 'Failed to send message.' };
  }
}

// Bin Actions
export async function getBins(): Promise<{ success: boolean; data?: Bin[]; error?: string }> {
  try {
    const binsCollection = collection(db, 'bins');
    const binSnapshot = await getDocs(binsCollection);
    const binList = binSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bin));
    return { success: true, data: binList };
  } catch (error) {
    return { success: false, error: 'Failed to fetch bins.' };
  }
}

const binSchema = z.object({
  id: z.string().min(3),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  wasteLevel: z.coerce.number().min(0).max(100),
  status: z.enum(['Empty', 'Half', 'Full']),
});


export async function handleAddBin(values: z.infer<typeof binSchema>) {
  try {
    const { id, ...binData } = values;
    await setDoc(doc(db, 'bins', id), {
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

export async function handleUpdateBin(values: z.infer<typeof binSchema>) {
  try {
    const { id, ...binData } = values;
    const binRef = doc(db, 'bins', id);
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

export async function handleDeleteBin(id: string) {
  try {
    await deleteDoc(doc(db, 'bins', id));
    revalidatePath('/admin');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: 'Failed to delete bin.' };
  }
}

// Admin Actions
export async function getContactMessages(): Promise<{ success: boolean; data?: ContactMessage[]; error?: string }> {
  try {
    const messagesCollection = collection(db, 'contactMessages');
    const q = query(messagesCollection, orderBy('createdAt', 'desc'));
    const messageSnapshot = await getDocs(q);
    const messageList = messageSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ContactMessage));
    return { success: true, data: messageList };
  } catch (error) {
    return { success: false, error: 'Failed to fetch messages.' };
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
