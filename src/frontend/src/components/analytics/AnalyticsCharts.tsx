import { useGetAppointmentsByStatus } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['oklch(var(--chart-1))', 'oklch(var(--chart-2))', 'oklch(var(--chart-3))', 'oklch(var(--chart-4))'];

export default function AnalyticsCharts() {
  const { data: scheduled = [] } = useGetAppointmentsByStatus('scheduled');
  const { data: arrived = [] } = useGetAppointmentsByStatus('arrived');
  const { data: served = [] } = useGetAppointmentsByStatus('served');
  const { data: expired = [] } = useGetAppointmentsByStatus('expired');

  const statusData = [
    { name: 'Scheduled', value: scheduled.length },
    { name: 'Arrived', value: arrived.length },
    { name: 'Served', value: served.length },
    { name: 'Expired', value: expired.length },
  ];

  const departmentData = [
    { name: 'General', count: [...scheduled, ...arrived, ...served, ...expired].filter(a => a.department === 'general').length },
    { name: 'Pediatrics', count: [...scheduled, ...arrived, ...served, ...expired].filter(a => a.department === 'pediatrics').length },
    { name: 'Gynecology', count: [...scheduled, ...arrived, ...served, ...expired].filter(a => a.department === 'gynecology').length },
    { name: 'Orthopedics', count: [...scheduled, ...arrived, ...served, ...expired].filter(a => a.department === 'orthopedics').length },
  ];

  const total = scheduled.length + arrived.length + served.length + expired.length;
  const expiryRate = total > 0 ? ((expired.length / total) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Total Appointments</CardTitle>
            <CardDescription>Today</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Completion Rate</CardTitle>
            <CardDescription>Served appointments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">
              {total > 0 ? ((served.length / total) * 100).toFixed(1) : '0'}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expiry Rate</CardTitle>
            <CardDescription>No-show appointments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{expiryRate}%</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Appointments by Status</CardTitle>
            <CardDescription>Distribution of appointment statuses</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Appointments by Department</CardTitle>
            <CardDescription>Volume across departments</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={departmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="oklch(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
