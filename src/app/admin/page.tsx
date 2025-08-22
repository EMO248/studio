
"use client";

import { useReducer, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { GameView } from "@/components/game/game-view";
import { useToast } from "@/hooks/use-toast";
import { gameReducer, initialState } from "@/app/page";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users, Wallet, DollarSign, CheckCircle, XCircle, Clock, ArrowUpCircle, ArrowDownCircle, Percent } from "lucide-react";

type WithdrawalStatus = "Pending" | "Approved" | "Rejected";

type Withdrawal = {
  id: number;
  user: string;
  amount: number;
  address: string;
  method: string;
  date: Date;
  status: WithdrawalStatus;
};

const initialWithdrawals: Withdrawal[] = [
    { id: 1, user: 'user-123', amount: 50, address: '0xabc...', method: 'USDT (TRC20)', date: new Date(), status: 'Pending' },
    { id: 2, user: 'user-456', amount: 25, address: 'Nagad: 017...', method: 'Nagad', date: new Date(Date.now() - 86400000), status: 'Approved' },
    { id: 3, user: 'user-789', amount: 100, address: 'bc1q...', method: 'BTC', date: new Date(Date.now() - 172800000), status: 'Rejected' },
    { id: 4, user: 'user-abc', amount: 15, address: 'UID: 12345', method: 'Binance UID', date: new Date(), status: 'Pending' },
];

type TransactionType = "Deposit" | "Withdrawal";

type TransactionStatus = "Completed" | "Pending" | "Rejected";

type Transaction = {
  id: number;
  user: string;
  type: TransactionType;
  amount: number;
  method: string;
  date: Date;
  status: TransactionStatus;
};

const initialTransactions: Transaction[] = [
    { id: 1, user: 'user-123', type: 'Deposit', amount: 100, method: 'USDT (TRC20)', date: new Date(), status: 'Completed' },
    { id: 2, user: 'user-456', type: 'Withdrawal', amount: 50, method: 'BTC', date: new Date(Date.now() - 86400000), status: 'Completed' },
    { id: 3, user: 'user-789', type: 'Deposit', amount: 200, method: 'Nagad', date: new Date(Date.now() - 172800000), status: 'Completed' },
    { id: 4, user: 'user-123', type: 'Withdrawal', amount: 25, method: 'USDT (TRC20)', date: new Date(), status: 'Pending' },
    { id: 5, user: 'user-abc', type: 'Withdrawal', amount: 15, method: 'Binance UID', date: new Date(), status: 'Rejected' },
];


export default function AdminPage() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const { toast } = useToast();
  const [manualCrashPoint, setManualCrashPoint] = useState<number | string>("");
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>(initialWithdrawals);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [commissionRate, setCommissionRate] = useState(state.referralCommissionRate);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSetManualCrashPoint = () => {
    const point = parseFloat(manualCrashPoint as string);
    if (!isNaN(point) && point > 1) {
      dispatch({ type: "SET_NEXT_CRASH_POINT", payload: point });
      toast({
        title: "Success",
        description: `Next crash point set to ${point.toFixed(2)}x`,
      });
      setManualCrashPoint("");
    } else {
      toast({
        title: "Error",
        description: "Please enter a valid number greater than 1.",
        variant: "destructive",
      });
    }
  };

  const handleSetCommissionRate = () => {
    const rate = parseFloat(commissionRate as any);
     if (!isNaN(rate) && rate >= 0 && rate <= 100) {
      dispatch({ type: "SET_REFERRAL_COMMISSION_RATE", payload: rate });
      toast({
        title: "Success",
        description: `Referral commission rate set to ${rate}%.`,
      });
    } else {
      toast({
        title: "Error",
        description: "Please enter a valid percentage between 0 and 100.",
        variant: "destructive",
      });
    }
  }

  const handleWithdrawalAction = (id: number, status: WithdrawalStatus) => {
    setWithdrawals(withdrawals.map(w => w.id === id ? { ...w, status } : w));
    toast({
        title: `Request ${status}`,
        description: `Withdrawal request #${id} has been ${status.toLowerCase()}.`
    })
  };
  
  const getStatusVariant = (status: TransactionStatus | WithdrawalStatus) => {
    switch (status) {
        case 'Completed':
        case 'Approved':
            return 'default';
        case 'Pending':
            return 'secondary';
        case 'Rejected':
            return 'destructive';
        default:
            return 'secondary';
    }
  }

  if (!isMounted) {
      return null;
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Admin Dashboard</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Game State</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{state.gameState}</div>
            <p className="text-xs text-muted-foreground">Current status of the game</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Multiplier</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{state.multiplier.toFixed(2)}x</div>
            <p className="text-xs text-muted-foreground">Live game multiplier</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Countdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{state.countdown.toFixed(1)}s</div>
            <p className="text-xs text-muted-foreground">Time until next round</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Crash Point</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{state.nextCrashPoint ? `${state.nextCrashPoint.toFixed(2)}x` : "Auto"}</div>
            <p className="text-xs text-muted-foreground">AI Predicted or Manual</p>
          </CardContent>
        </Card>
      </div>
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">+20.1% from last hour</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total User Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">$45,231.89</div>
            <p className="text-xs text-muted-foreground">Total funds in user accounts</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Withdrawn</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">$12,345.67</div>
            <p className="text-xs text-muted-foreground">In the last 24 hours</p>
            </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Live Game Preview</CardTitle>
             <CardDescription>A real-time view of the game as users see it.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
             <GameView state={state} dispatch={dispatch} toast={() => {}} />
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Admin Controls</CardTitle>
            <CardDescription>Manually control game variables.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="manual-crash">Set Next Crash Point</Label>
              <div className="flex space-x-2">
                <Input
                  id="manual-crash"
                  type="number"
                  placeholder="e.g., 2.5"
                  value={manualCrashPoint}
                  onChange={(e) => setManualCrashPoint(e.target.value)}
                />
                <Button onClick={handleSetManualCrashPoint}>Set</Button>
              </div>
               <p className="text-xs text-muted-foreground">Override the AI prediction for the next round.</p>
            </div>
             <div className="space-y-4">
                 <h3 className="text-md font-medium">Game History</h3>
                 <div className="h-40 overflow-y-auto rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Crash Point</TableHead>
                                <TableHead className="text-right">Result</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {state.history.map((crashPoint, index) => (
                                <TableRow key={index}>
                                <TableCell>{crashPoint.toFixed(2)}x</TableCell>
                                <TableCell className="text-right">
                                     <Badge
                                        variant={crashPoint < 2 ? "secondary" : crashPoint < 5 ? "default" : "destructive"}
                                        className="text-xs font-semibold"
                                        >
                                        {crashPoint < 2 ? "Low" : crashPoint < 5 ? "Medium" : "High"}
                                    </Badge>
                                </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                 </div>
             </div>
             <div className="space-y-2">
                <Label htmlFor="commission-rate">Referral Commission Rate (%)</Label>
                <div className="flex space-x-2">
                    <Input
                    id="commission-rate"
                    type="number"
                    placeholder="e.g., 5"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(parseFloat(e.target.value))}
                    />
                    <Button onClick={handleSetCommissionRate}>Save</Button>
                </div>
                <p className="text-xs text-muted-foreground">Set the commission percentage for referrals.</p>
            </div>
          </CardContent>
        </Card>
      </div>
       <Card>
        <CardHeader>
          <CardTitle>Withdrawal Requests</CardTitle>
          <CardDescription>Review and manage user withdrawal requests.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User ID</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {withdrawals.map((w) => (
                  <TableRow key={w.id}>
                    <TableCell className="font-mono text-xs">{w.user}</TableCell>
                    <TableCell>${w.amount.toFixed(2)}</TableCell>
                    <TableCell>{w.method}</TableCell>
                    <TableCell className="font-mono text-xs">{w.address}</TableCell>
                    <TableCell>{w.date.toLocaleDateString()}</TableCell>
                    <TableCell>
                       <Badge
                        variant={getStatusVariant(w.status)}
                        className="capitalize"
                      >
                        {w.status === 'Approved' && <CheckCircle className="mr-1 h-3 w-3" />}
                        {w.status === 'Rejected' && <XCircle className="mr-1 h-3 w-3" />}
                        {w.status === 'Pending' && <Clock className="mr-1 h-3 w-3" />}
                        {w.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {w.status === 'Pending' ? (
                        <div className="flex gap-2 justify-end">
                          <Button variant="outline" size="sm" onClick={() => handleWithdrawalAction(w.id, 'Approved')}>Approve</Button>
                          <Button variant="destructive" size="sm" onClick={() => handleWithdrawalAction(w.id, 'Rejected')}>Reject</Button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">Handled</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>View all deposit and withdrawal history.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User ID</TableHead>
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
                    <TableCell className="font-mono text-xs">{t.user}</TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2">
                           {t.type === 'Deposit' ? <ArrowUpCircle className="h-4 w-4 text-green-500" /> : <ArrowDownCircle className="h-4 w-4 text-red-500" />}
                           {t.type}
                        </div>
                    </TableCell>
                    <TableCell>${t.amount.toFixed(2)}</TableCell>
                    <TableCell>{t.method}</TableCell>
                    <TableCell>{t.date.toLocaleDateString()}</TableCell>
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
    </div>
  );
}
