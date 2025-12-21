'use client';

import type { Bin } from '@/lib/types';
import { DataTable } from './data-table/data-table';
import { columns } from './data-table/columns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BinForm } from './BinForm';

interface BinManagementProps {
  bins: Bin[];
  setBins: React.Dispatch<React.SetStateAction<Bin[]>>;
}

export default function BinManagement({ bins, setBins }: BinManagementProps) {

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>All Bins</CardTitle>
        <BinForm setBins={setBins} />
      </CardHeader>
      <CardContent>
        <DataTable columns={columns({ setBins })} data={bins} />
      </CardContent>
    </Card>
  );
}
