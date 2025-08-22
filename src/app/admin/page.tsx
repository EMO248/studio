
"use client";

import { useReducer, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { GameView } from "@/components/game/game-view";
import { useToast } from "@/hooks/use-toast";
import { gameReducer, initialState, PaymentMethod } from "@/app/page";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users, Wallet, DollarSign, CheckCircle, XCircle, Clock, ArrowUpCircle, ArrowDownCircle, Percent, Trash, PlusCircle, CreditCard, Landmark, Pencil, Settings, Bot } from "lucide-react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";

type RequestStatus = "Pending" | "Approved" | "Rejected";

type Withdrawal = {
  id: number;
  user: string;
  amount: number;
  address: string;
  method: string;
  date: Date;
  status: RequestStatus;
};

type DepositRequest = {
  id: number;
  user: string;
  amount: number;
  method: string;
  date: Date;
  status: RequestStatus;
};

const initialWithdrawals: Withdrawal[] = [
    { id: 1, user: 'user-123', amount: 50, address: '0xabc...', method: 'USDT (TRC20)', date: new Date(), status: 'Pending' },
    { id: 2, user: 'user-456', amount: 25, address: 'Nagad: 017...', method: 'Nagad', date: new Date(Date.now() - 86400000), status: 'Approved' },
    { id: 3, user: 'user-789', amount: 100, address: 'bc1q...', method: 'BTC', date: new Date(Date.now() - 172800000), status: 'Rejected' },
    { id: 4, user: 'user-abc', amount: 15, address: 'UID: 12345', method: 'Binance UID', date: new Date(), status: 'Pending' },
];

const initialDepositRequests: DepositRequest[] = [
    { id: 1, user: 'user-123', amount: 100, method: 'USDT (TRC20)', date: new Date(), status: 'Pending' },
    { id: 2, user: 'user-456', amount: 200, method: 'BTC', date: new Date(Date.now() - 86400000), status: 'Approved' },
    { id: 3, user: 'user-789', amount: 50, method: 'Nagad', date: new Date(Date.now() - 172800000), status: 'Rejected' },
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

const emptyMethod: PaymentMethod & { type: string, originalName?: string } = { type: 'deposit', name: '', address: '', icon: '', group: 'crypto', addressPlaceholder: '' };

export default function AdminPage() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const { toast } = useToast();
  const [manualCrashPoint, setManualCrashPoint] = useState<number | string>("");
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>(initialWithdrawals);
  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>(initialDepositRequests);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [commissionRate, setCommissionRate] = useState<number | string>(state.referralCommissionRate);
  const [minWithdrawal, setMinWithdrawal] = useState<number | string>(state.minWithdrawal);
  const [maxWithdrawal, setMaxWithdrawal] = useState<number | string>(state.maxWithdrawal);
  const [isMounted, setIsMounted] = useState(false);
  const [methodToEdit, setMethodToEdit] = useState(emptyMethod);
  const [isMethodDialogOpen, setMethodDialogOpen] = useState(false);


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
    const rate = parseFloat(commissionRate as string);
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

  const handleSetMinWithdrawal = () => {
    const amount = parseFloat(minWithdrawal as string);
    if (!isNaN(amount) && amount >= 0) {
        dispatch({ type: 'SET_MIN_WITHDRAWAL', payload: amount });
        toast({ title: 'Success', description: `Minimum withdrawal amount set to ${amount}.` });
    } else {
        toast({ title: 'Error', description: 'Please enter a valid amount.', variant: 'destructive' });
    }
  };

  const handleSetMaxWithdrawal = () => {
    const amount = parseFloat(maxWithdrawal as string);
    if (!isNaN(amount) && amount > 0 && amount >= parseFloat(minWithdrawal as string)) {
        dispatch({ type: 'SET_MAX_WITHDRAWAL', payload: amount });
        toast({ title: 'Success', description: `Maximum withdrawal amount set to ${amount}.` });
    } else {
        toast({ title: 'Error', description: 'Please enter a valid amount greater than the minimum.', variant: 'destructive' });
    }
  };


  const handleWithdrawalAction = (id: number, status: RequestStatus) => {
    setWithdrawals(withdrawals.map(w => w.id === id ? { ...w, status } : w));
    toast({
        title: `Request ${status}`,
        description: `Withdrawal request #${id} has been ${status.toLowerCase()}.`
    })
  };

    const handleDepositAction = (id: number, status: RequestStatus) => {
        setDepositRequests(depositRequests.map(d => d.id === id ? { ...d, status } : d));
        const deposit = depositRequests.find(d => d.id === id);
        if (status === 'Approved' && deposit) {
             // In a real app, you would dispatch an action to add funds to the user's balance
            toast({
                title: `Request Approved`,
                description: `Deposit request #${id} has been approved for $${deposit.amount}.`
            })
        } else {
            toast({
                title: `Request ${status}`,
                description: `Deposit request #${id} has been ${status.toLowerCase()}.`
            })
        }
    };
  
  const getStatusVariant = (status: TransactionStatus | RequestStatus) => {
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

  const openAddMethodDialog = () => {
    setMethodToEdit(emptyMethod);
    setMethodDialogOpen(true);
  }

  const openEditMethodDialog = (method: PaymentMethod, type: 'deposit' | 'withdrawal') => {
    setMethodToEdit({ ...method, type, originalName: method.name });
    setMethodDialogOpen(true);
  }

  const handleSaveMethod = () => {
    if (!methodToEdit.name) {
      toast({ title: 'Error', description: 'Method name is required.', variant: 'destructive'});
      return;
    }

    const { type, originalName, ...newMethod } = methodToEdit;

    if (originalName) {
        // Editing existing method
        dispatch({ type: 'EDIT_PAYMENT_METHOD', payload: { originalName, method: newMethod, type: type as 'deposit' | 'withdrawal' } });
        toast({ title: 'Success', description: `${newMethod.name} updated.`});
    } else {
        // Adding new method
        dispatch({ type: 'ADD_PAYMENT_METHOD', payload: { ...newMethod, type } });
        toast({ title: 'Success', description: `${newMethod.name} added.`});
    }

    setMethodDialogOpen(false);
    setMethodToEdit(emptyMethod);
  }

  const handleRemoveMethod = (name: string, type: 'deposit' | 'withdrawal') => {
      dispatch({ type: 'REMOVE_PAYMENT_METHOD', payload: { name, type }});
      toast({ title: 'Success', description: `${name} removed.`});
  }

  const handleToggleAutoApproveWithdrawals = () => {
      dispatch({ type: 'TOGGLE_AUTO_APPROVE_WITHDRAWALS' });
      toast({ title: 'Success', description: `Auto approval for withdrawals is now ${!state.autoApproveWithdrawals ? 'ON' : 'OFF'}`});
  }

  const handleToggleAutoApproveDeposits = () => {
      dispatch({ type: 'TOGGLE_AUTO_APPROVE_DEPOSITS' });
      toast({ title: 'Success', description: `Auto approval for deposits is now ${!state.autoApproveDeposits ? 'ON' : 'OFF'}`});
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
                    onChange={(e) => {
                        const value = e.target.value;
                        setCommissionRate(value === '' ? '' : parseFloat(value));
                    }}
                    />
                    <Button onClick={handleSetCommissionRate}>Save</Button>
                </div>
                <p className="text-xs text-muted-foreground">Set the commission percentage for referrals.</p>
            </div>
          </CardContent>
        </Card>
      </div>

       <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Payment Method Management</CardTitle>
            <CardDescription>Add or remove deposit and withdrawal options.</CardDescription>
          </div>
            <Button onClick={openAddMethodDialog}><PlusCircle className="mr-2 h-4 w-4" /> Add Method</Button>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
            <div>
                 <h3 className="font-semibold flex items-center gap-2 mb-2"><Landmark className="h-5 w-5"/> Deposit Methods</h3>
                 <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Group</TableHead>
                                <TableHead>Address</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {state.depositMethods.map(method => (
                                <TableRow key={method.name}>
                                    <TableCell>{method.name}</TableCell>
                                    <TableCell className="capitalize">{method.group}</TableCell>
                                    <TableCell className="text-xs font-mono">{method.address}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => openEditMethodDialog(method, 'deposit')}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleRemoveMethod(method.name, 'deposit')}>
                                            <Trash className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                 </div>
            </div>
            <div>
                 <h3 className="font-semibold flex items-center gap-2 mb-2"><CreditCard className="h-5 w-5"/> Withdrawal Methods</h3>
                 <div className="rounded-md border">
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Group</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                             {state.withdrawalMethods.map(method => (
                                <TableRow key={method.name}>
                                    <TableCell>{method.name}</TableCell>
                                    <TableCell className="capitalize">{method.group}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => openEditMethodDialog(method, 'withdrawal')}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleRemoveMethod(method.name, 'withdrawal')}>
                                            <Trash className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                 </div>
            </div>
        </CardContent>
      </Card>
      
      <Dialog open={isMethodDialogOpen} onOpenChange={setMethodDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{methodToEdit.originalName ? 'Edit' : 'Add'} Payment Method</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                 <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="method-type" className="text-right">Type</Label>
                    <select id="method-type" value={methodToEdit.type} onChange={(e) => setMethodToEdit({...methodToEdit, type: e.target.value})} className="col-span-3 bg-input border rounded-md p-2">
                        <option value="deposit">Deposit</option>
                        <option value="withdrawal">Withdrawal</option>
                    </select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="method-name" className="text-right">Name</Label>
                    <Input id="method-name" value={methodToEdit.name} onChange={(e) => setMethodToEdit({...methodToEdit, name: e.target.value})} className="col-span-3" placeholder="e.g. USDT (TRC20)" />
                </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="method-group" className="text-right">Group</Label>
                        <select id="method-group" value={methodToEdit.group} onChange={(e) => setMethodToEdit({...methodToEdit, group: e.target.value as 'crypto' | 'other'})} className="col-span-3 bg-input border rounded-md p-2">
                        <option value="crypto">Crypto</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="method-address" className="text-right">Address / Info</Label>
                    <Input id="method-address" value={methodToEdit.address} onChange={(e) => setMethodToEdit({...methodToEdit, address: e.target.value})} className="col-span-3" placeholder="e.g. TXYZ... or Your Bkash Number"/>
                </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="method-placeholder" className="text-right">Placeholder</Label>
                    <Input id="method-placeholder" value={methodToEdit.addressPlaceholder} onChange={(e) => setMethodToEdit({...methodToEdit, addressPlaceholder: e.target.value})} className="col-span-3" placeholder="e.g. Your TRC20 Address"/>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="method-icon" className="text-right">Icon Path</Label>
                    <Input id="method-icon" value={methodToEdit.icon ?? ""} onChange={(e) => setMethodToEdit({...methodToEdit, icon: e.target.value})} className="col-span-3" placeholder="e.g. /crypto/usdt.svg" />
                </div>
            </div>
            <DialogFooter>
                <Button onClick={handleSaveMethod}>Save Changes</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
    
    <div className="grid gap-4 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5"/> Withdrawal Settings</CardTitle>
                <CardDescription>Configure the minimum and maximum withdrawal amounts.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="min-withdrawal">Minimum Withdrawal</Label>
                    <div className="flex space-x-2">
                        <Input
                        id="min-withdrawal"
                        type="number"
                        value={minWithdrawal}
                        onChange={(e) => {
                            const value = e.target.value;
                            setMinWithdrawal(value === '' ? '' : parseFloat(value));
                        }}
                        />
                        <Button onClick={handleSetMinWithdrawal}>Save</Button>
                    </div>
                    <p className="text-xs text-muted-foreground">The minimum amount a user can withdraw.</p>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="max-withdrawal">Maximum Withdrawal</Label>
                    <div className="flex space-x-2">
                        <Input
                        id="max-withdrawal"
                        type="number"
                        value={maxWithdrawal}
                        onChange={(e) => {
                            const value = e.target.value;
                            setMaxWithdrawal(value === '' ? '' : parseFloat(value));
                        }}
                        />
                        <Button onClick={handleSetMaxWithdrawal}>Save</Button>
                    </div>
                    <p className="text-xs text-muted-foreground">The maximum amount a user can withdraw.</p>
                </div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Bot className="h-5 w-5"/> Automation Settings</CardTitle>
                <CardDescription>Configure automatic payment gateway settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                    <Switch id="auto-approve-deposits" checked={state.autoApproveDeposits} onCheckedChange={handleToggleAutoApproveDeposits} />
                    <Label htmlFor="auto-approve-deposits">Auto-Approve Deposits</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <Switch id="auto-approve-withdrawals" checked={state.autoApproveWithdrawals} onCheckedChange={handleToggleAutoApproveWithdrawals} />
                    <Label htmlFor="auto-approve-withdrawals">Auto-Approve Withdrawals</Label>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                    When enabled, requests will be automatically approved.
                </p>
            </CardContent>
        </Card>
    </div>

       <Card>
        <CardHeader>
          <CardTitle>Deposit Requests</CardTitle>
          <CardDescription>Review and manage user deposit requests.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User ID</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {depositRequests.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-mono text-xs">{d.user}</TableCell>
                    <TableCell>${d.amount.toFixed(2)}</TableCell>
                    <TableCell>{d.method}</TableCell>
                    <TableCell>{d.date.toLocaleDateString()}</TableCell>
                    <TableCell>
                       <Badge
                        variant={getStatusVariant(d.status)}
                        className="capitalize"
                      >
                        {d.status === 'Approved' && <CheckCircle className="mr-1 h-3 w-3" />}
                        {d.status === 'Rejected' && <XCircle className="mr-1 h-3 w-3" />}
                        {d.status === 'Pending' && <Clock className="mr-1 h-3 w-3" />}
                        {d.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {d.status === 'Pending' ? (
                        <div className="flex gap-2 justify-end">
                          <Button variant="outline" size="sm" onClick={() => handleDepositAction(d.id, 'Approved')}>Approve</Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDepositAction(d.id, 'Rejected')}>Reject</Button>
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

    
