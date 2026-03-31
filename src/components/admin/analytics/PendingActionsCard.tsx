import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, ChevronRight, Users, Wallet, UserPlus } from 'lucide-react';

const pendingItems = [
  { icon: Users, label: 'Pending promoters', count: 3, color: 'text-primary' },
  { icon: Wallet, label: 'Pending commissions', count: 5, color: 'text-primary' },
  { icon: UserPlus, label: 'Pending referrals', count: 12, color: 'text-primary' },
];

const PendingActionsCard = () => {
  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-yellow-500" />
          Pending Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {pendingItems.map((item) => (
            <button
              key={item.label}
              className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-yellow-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="text-2xl font-bold text-foreground">{item.count}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default PendingActionsCard;
