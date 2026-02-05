import { Metadata } from 'next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, Calendar as CalendarIcon } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Calendar | AH CRM',
  description: 'Schedule and manage events',
}

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-muted-foreground">
            Schedule site visits, installations, and meetings
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Event
        </Button>
      </div>

      <Tabs defaultValue="month" className="space-y-4">
        <TabsList>
          <TabsTrigger value="month">Month</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="agenda">Agenda</TabsTrigger>
        </TabsList>
        <TabsContent value="month">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5" />
                Monthly View
              </CardTitle>
            </CardHeader>
            <CardContent className="min-h-[500px]">
              <p className="text-muted-foreground">
                Full calendar with month view will be implemented here.
                Event types: Site Visit (green), Installation (blue), Meeting (yellow), Follow-up (orange)
              </p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="week">
          <Card>
            <CardHeader>
              <CardTitle>Weekly View</CardTitle>
            </CardHeader>
            <CardContent className="min-h-[500px]">
              <p className="text-muted-foreground">
                Weekly calendar view will be implemented here.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="day">
          <Card>
            <CardHeader>
              <CardTitle>Daily View</CardTitle>
            </CardHeader>
            <CardContent className="min-h-[500px]">
              <p className="text-muted-foreground">
                Daily calendar view will be implemented here.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="agenda">
          <Card>
            <CardHeader>
              <CardTitle>Agenda View</CardTitle>
            </CardHeader>
            <CardContent className="min-h-[500px]">
              <p className="text-muted-foreground">
                Agenda list view will be implemented here.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
