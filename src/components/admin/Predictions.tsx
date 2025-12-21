'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import type { Bin } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { handlePredictBinFillLevel } from '@/app/actions';
import { Loader2, Wand2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { ChartTooltipContent } from '../ui/chart';

const formSchema = z.object({
  binId: z.string().nonempty({ message: 'Please select a bin.' }),
  predictionHorizonDays: z.coerce.number().min(1).max(30),
});

interface PredictionsProps {
  bins: Bin[];
}

type PredictionResult = {
  day: string;
  level: number;
  range: [number, number];
};

export default function Predictions({ bins }: PredictionsProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState<PredictionResult[] | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      predictionHorizonDays: 7,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setPrediction(null);
    const result = await handlePredictBinFillLevel(values);

    if (result.success && result.data) {
      setPrediction(result.data);
      toast({
        title: 'Prediction Generated',
        description: 'AI has forecast the fill levels.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Prediction Failed',
        description: result.error || 'Could not generate prediction.',
      });
    }
    setIsLoading(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Predictive Fill-Level Analysis</CardTitle>
        <CardDescription>Use AI to forecast future waste levels in a bin.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <FormField
              control={form.control}
              name="binId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Bin</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a bin to predict" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {bins.map((bin) => (
                        <SelectItem key={bin.id} value={bin.id}>
                          {bin.id}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="predictionHorizonDays"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prediction Days</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading} className="w-full md:w-auto">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Predicting...
                </>
              ) : (
                <>
                  <Wand2 className="mr-2 h-4 w-4" />
                  Predict Fill Level
                </>
              )}
            </Button>
          </form>
        </Form>
        {prediction && (
          <div className="space-y-4 pt-4">
             <Alert className="bg-primary/10 border-primary/20">
                <Wand2 className="h-4 w-4 !text-primary" />
                <AlertTitle className="font-bold text-primary">Prediction Results</AlertTitle>
                <AlertDescription className="text-primary/80">
                    The chart below shows the predicted fill level for the selected bin over the next {form.getValues('predictionHorizonDays')} days.
                </AlertDescription>
             </Alert>
            <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={prediction}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis domain={[0, 100]} label={{ value: 'Fill Level (%)', angle: -90, position: 'insideLeft' }} />
                        <Tooltip
                            cursor={{ fill: 'hsl(var(--muted))' }}
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  const data = payload[0].payload;
                                  return (
                                    <div className="rounded-lg border bg-background p-2 shadow-sm">
                                      <div className="grid grid-cols-2 gap-2">
                                        <div className="flex flex-col">
                                          <span className="text-[0.70rem] uppercase text-muted-foreground">
                                            Day
                                          </span>
                                          <span className="font-bold text-muted-foreground">
                                            {data.day}
                                          </span>
                                        </div>
                                        <div className="flex flex-col">
                                          <span className="text-[0.70rem] uppercase text-muted-foreground">
                                            Predicted Level
                                          </span>
                                          <span className="font-bold">
                                            {data.level}%
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  )
                                }
                                return null
                              }}
                        />
                        <Bar dataKey="level" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
