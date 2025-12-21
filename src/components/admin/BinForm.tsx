'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { handleAddBin, handleUpdateBin } from '@/app/actions';
import type { Bin } from '@/lib/types';
import { useState } from 'react';
import { PlusCircle, Edit } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { firebaseConfig } from '@/firebase/config';

const formSchema = z.object({
  id: z.string().min(3, 'Bin ID must be at least 3 characters.'),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  wasteLevel: z.coerce.number().min(0).max(100),
  status: z.enum(['Empty', 'Half', 'Full']),
});

type BinFormValues = z.infer<typeof formSchema>;

type BinFormProps = {
  bin?: Bin;
  isEditMode?: boolean;
  setBins?: React.Dispatch<React.SetStateAction<Bin[]>>;
};

export function BinForm({ bin, isEditMode = false, setBins }: BinFormProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<BinFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: bin?.id || '',
      lat: bin?.location.lat || 0,
      lng: bin?.location.lng || 0,
      wasteLevel: bin?.wasteLevel || 0,
      status: bin?.status || 'Empty',
    },
  });
  
  // Reset form when dialog opens for a new bin
  React.useEffect(() => {
    if (open && !isEditMode) {
      form.reset({
        id: '',
        lat: 0,
        lng: 0,
        wasteLevel: 0,
        status: 'Empty'
      });
    } else if (open && isEditMode && bin) {
      form.reset({
        id: bin.id,
        lat: bin.location.lat,
        lng: bin.location.lng,
        wasteLevel: bin.wasteLevel,
        status: bin.status,
      });
    }
  }, [open, isEditMode, bin, form]);


  async function onSubmit(values: BinFormValues) {
    const action = isEditMode ? handleUpdateBin : handleAddBin;
    const result = await action(firebaseConfig, values);

    if (result.success) {
      if (setBins) {
        const newBinData = {
            ...values,
            location: { lat: values.lat, lng: values.lng },
            lastUpdated: new Date()
        } as unknown as Bin; // Firestore timestamp will be different, but this is for optimistic UI

        if (isEditMode) {
            setBins(prev => prev.map(b => b.id === values.id ? { ...b, ...newBinData} : b));
        } else {
            setBins(prev => [...prev, newBinData]);
        }
      }

      toast({
        title: `Bin ${isEditMode ? 'Updated' : 'Added'}`,
        description: `Bin ${values.id} has been successfully ${isEditMode ? 'updated' : 'added'}.`,
      });
      setOpen(false);
    } else {
      toast({
        variant: 'destructive',
        title: `Error ${isEditMode ? 'Updating' : 'Adding'} Bin`,
        description: result.error,
      });
    }
  }
  
  const trigger = isEditMode ? (
    <div className="flex items-center w-full cursor-pointer">
      <Edit className="mr-2 h-4 w-4"/>
      <span>Edit</span>
    </div>
  ) : (
    <Button variant="outline" size="sm" className="h-8">
      <PlusCircle className="mr-2 h-4 w-4" />
      Add Bin
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Bin' : 'Add New Bin'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bin ID</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., bin-001" {...field} disabled={isEditMode} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="lat"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Latitude</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.0001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lng"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Longitude</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.0001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="wasteLevel"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Waste Level (%)</FormLabel>
                        <FormControl>
                        <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Status</FormLabel>
                         <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="Empty">Empty</SelectItem>
                                <SelectItem value="Half">Half</SelectItem>
                                <SelectItem value="Full">Full</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>

            <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? 'Saving...' : 'Save Bin'}
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}