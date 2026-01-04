
'use client';

import type { Bin } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { formatLastUpdated } from '@/lib/utils';
import { Trash2, Trash, Recycle } from 'lucide-react';
import { useMemo } from 'react';

type BinListProps = {
  bins: Bin[];
};

const getStatusIcon = (status: Bin['status']) => {
  switch (status) {
    case 'Full':
      return <Trash2 className="h-5 w-5 text-destructive" />;
    case 'Half':
      return <Trash className="h-5 w-5 text-yellow-500" />;
    case 'Empty':
      return <Recycle className="h-5 w-5 text-primary" />;
    default:
      return null;
  }
};

const getStatusColor = (wasteLevel: number) => {
    if (wasteLevel > 80) return "bg-destructive";
    if (wasteLevel > 50) return "bg-yellow-500";
    return "bg-primary";
}


export default function BinList({ bins }: BinListProps) {
  const sortedBins = useMemo(() => {
    return [...bins].sort((a, b) => b.wasteLevel - a.wasteLevel);
  }, [bins]);

  if (bins.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">No bins found.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {sortedBins.map((bin) => (
        <Card key={bin.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{bin.id}</CardTitle>
            {getStatusIcon(bin.status)}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bin.wasteLevel}% Full</div>
            <p className="text-xs text-muted-foreground mb-2">
              Last updated {bin.lastUpdated ? formatLastUpdated(bin.lastUpdated.toDate()) : 'recently'}
            </p>
            <Progress value={bin.wasteLevel} indicatorClassName={getStatusColor(bin.wasteLevel)} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
