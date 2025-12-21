'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { Bin } from '@/lib/types';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTableRowActions } from './data-table-row-actions';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

type ColumnsProps = {
  setBins: React.Dispatch<React.SetStateAction<Bin[]>>;
};

export const columns = ({ setBins }: ColumnsProps): ColumnDef<Bin>[] => [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'id',
    header: 'Bin ID',
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as Bin['status'];
      const variant = status === 'Full' ? 'destructive' : status === 'Half' ? 'secondary' : 'default';

      return <Badge variant={variant}>{status}</Badge>;
    },
  },
  {
    accessorKey: 'wasteLevel',
    header: 'Waste Level',
    cell: ({ row }) => {
      const level = row.getValue('wasteLevel') as number;
      return <span>{level}%</span>;
    },
  },
  {
    accessorKey: 'location',
    header: 'Location',
    cell: ({ row }) => {
      const location = row.getValue('location') as Bin['location'];
      return (
        <div className="text-xs">
          <div>Lat: {location.lat.toFixed(4)}</div>
          <div>Lng: {location.lng.toFixed(4)}</div>
        </div>
      );
    },
  },
  {
    accessorKey: 'lastUpdated',
    header: 'Last Updated',
    cell: ({ row }) => {
      const date = (row.getValue('lastUpdated') as any)?.toDate();
      if (!date) return null;
      return <span>{format(date, 'PPP p')}</span>;
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => <DataTableRowActions row={row} setBins={setBins} />,
  },
];
