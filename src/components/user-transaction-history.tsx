
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowUpCircle, ArrowDownCircle, CheckCircle, XCircle, Clock } from "lucide-react";

export type UserTransaction = {
  id: number;
  type: "Deposit" | "Withdrawal";
  amount: number;
  method: string;
  date: Date;
  status: "Completed" | "Pending" | "Rejected";
};

interface UserTransactionHistoryProps {
  transactions: UserTransaction[];
}

export function UserTransactionHistory({ transactions }: UserTransactionHistoryProps) {
  
  const getStatusVariant = (status: UserTransaction['status']) => {
    switch (status) {
        case 'Completed':
            return 'default';
        case 'Pending':
            return 'secondary';
        case 'Rejected':
            return 'destructive';
        default:
            return 'secondary';
    }
  }

  return (
    <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>Your recent deposits and withdrawals.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell>
                        <div className="flex items-center gap-2">
                           {t.type === 'Deposit' ? <ArrowUpCircle className="h-4 w-4 text-green-500" /> : <ArrowDownCircle className="h-4 w-4 text-red-500" />}
                           {t.type}
                        </div>
                    </TableCell>
                    <TableCell>${t.amount.toFixed(2)}</TableCell>
                    <TableCell>{t.method}</TableCell>
                    <TableCell>{t.date.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge
                        variant={getStatusVariant(t.status)}
                        className="capitalize"
                      >
                        {t.status === 'Completed' && <CheckCircle className="mr-1 h-3 w-3" />}
                        {t.status === 'Rejected' && <XCircle className="mr-1 h-3 w-3" />}
                        {t.status === 'Pending' && <Clock className="mr-1 h-3 w-3" />}
                        {t.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
  );
}
