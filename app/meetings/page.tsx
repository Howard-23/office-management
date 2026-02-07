'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2, MoreHorizontal, Calendar, Clock, Users, Video, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStore } from '@/store/useStore';
import { Meeting } from '@/types';
import { format, parseISO, isAfter, addHours } from 'date-fns';
import { cn } from '@/lib/utils';

export default function MeetingsPage() {
  const { employees, meetings, addMeeting, updateMeeting, deleteMeeting } = useStore();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [meetingDate, setMeetingDate] = useState<Date>();
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [room, setRoom] = useState('');
  const [organizerId, setOrganizerId] = useState('');
  const [selectedAttendees, setSelectedAttendees] = useState<string[]>([]);

  const now = new Date();
  const upcomingMeetings = meetings.filter((m) => isAfter(parseISO(m.startTime), now));
  const pastMeetings = meetings.filter((m) => !isAfter(parseISO(m.startTime), now));

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setMeetingDate(undefined);
    setStartTime('09:00');
    setEndTime('10:00');
    setRoom('');
    setOrganizerId('');
    setSelectedAttendees([]);
  };

  const handleAdd = () => {
    if (meetingDate && organizerId) {
      const dateStr = meetingDate.toISOString().split('T')[0];
      const startDateTime = new Date(`${dateStr}T${startTime}`).toISOString();
      const endDateTime = new Date(`${dateStr}T${endTime}`).toISOString();

      addMeeting({
        title,
        description,
        startTime: startDateTime,
        endTime: endDateTime,
        room,
        attendees: selectedAttendees,
        organizerId,
      });
      resetForm();
      setIsAddDialogOpen(false);
    }
  };

  const handleEdit = () => {
    if (selectedMeeting && meetingDate) {
      const dateStr = meetingDate.toISOString().split('T')[0];
      const startDateTime = new Date(`${dateStr}T${startTime}`).toISOString();
      const endDateTime = new Date(`${dateStr}T${endTime}`).toISOString();

      updateMeeting(selectedMeeting.id, {
        title,
        description,
        startTime: startDateTime,
        endTime: endDateTime,
        room,
        attendees: selectedAttendees,
        organizerId,
      });
      setIsEditDialogOpen(false);
      setSelectedMeeting(null);
    }
  };

  const handleDelete = () => {
    if (selectedMeeting) {
      deleteMeeting(selectedMeeting.id);
      setIsDeleteDialogOpen(false);
      setSelectedMeeting(null);
    }
  };

  const openEditDialog = (meeting: Meeting) => {
    setSelectedMeeting(meeting);
    setTitle(meeting.title);
    setDescription(meeting.description);
    setMeetingDate(parseISO(meeting.startTime));
    setStartTime(format(parseISO(meeting.startTime), 'HH:mm'));
    setEndTime(format(parseISO(meeting.endTime), 'HH:mm'));
    setRoom(meeting.room);
    setOrganizerId(meeting.organizerId);
    setSelectedAttendees(meeting.attendees);
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (meeting: Meeting) => {
    setSelectedMeeting(meeting);
    setIsDeleteDialogOpen(true);
  };

  const toggleAttendee = (employeeId: string) => {
    setSelectedAttendees((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const MeetingForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="grid gap-4 py-4">
      <div className="space-y-2">
        <Label htmlFor="title">Meeting Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter meeting title"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Meeting agenda and details..."
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'w-full justify-start text-left font-normal',
                  !meetingDate && 'text-muted-foreground'
                )}
              >
                <Calendar className="mr-2 h-4 w-4" />
                {meetingDate ? format(meetingDate, 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={meetingDate}
                onSelect={setMeetingDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
        <div className="space-y-2">
          <Label>Room/Location</Label>
          <Input
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="e.g., Conference Room A"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Start Time</Label>
          <Input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>End Time</Label>
          <Input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Organizer</Label>
        <Select value={organizerId} onValueChange={setOrganizerId}>
          <SelectTrigger>
            <SelectValue placeholder="Select organizer" />
          </SelectTrigger>
          <SelectContent>
            {employees.map((emp) => (
              <SelectItem key={emp.id} value={emp.id}>
                {emp.firstName} {emp.lastName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Attendees</Label>
        <div className="border rounded-lg p-4 max-h-40 overflow-y-auto">
          {employees.map((emp) => (
            <label key={emp.id} className="flex items-center gap-2 py-1 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedAttendees.includes(emp.id)}
                onChange={() => toggleAttendee(emp.id)}
                className="rounded border-gray-300"
              />
              <span className="text-sm">
                {emp.firstName} {emp.lastName}
              </span>
            </label>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {selectedAttendees.length} attendee(s) selected
        </p>
      </div>
    </div>
  );

  const MeetingTable = ({ data }: { data: Meeting[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Meeting</TableHead>
          <TableHead>Date & Time</TableHead>
          <TableHead>Location</TableHead>
          <TableHead>Organizer</TableHead>
          <TableHead>Attendees</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((meeting) => {
          const organizer = employees.find((e) => e.id === meeting.organizerId);
          const isUpcoming = isAfter(parseISO(meeting.startTime), new Date());
          return (
            <TableRow key={meeting.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{meeting.title}</p>
                  <p className="text-sm text-muted-foreground truncate max-w-xs">
                    {meeting.description}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p>{format(parseISO(meeting.startTime), 'MMM d, yyyy')}</p>
                  <p className="text-sm text-muted-foreground">
                    {format(parseISO(meeting.startTime), 'h:mm a')} -{' '}
                    {format(parseISO(meeting.endTime), 'h:mm a')}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{meeting.room}</span>
                </div>
              </TableCell>
              <TableCell>
                {organizer ? (
                  <span>
                    {organizer.firstName} {organizer.lastName}
                  </span>
                ) : (
                  'Unknown'
                )}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{meeting.attendees.length}</span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => openEditDialog(meeting)}>
                      <Edit2 className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openDeleteDialog(meeting)}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Meetings</h2>
          <p className="text-muted-foreground">Schedule and manage team meetings</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Schedule Meeting
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Schedule New Meeting</DialogTitle>
              <DialogDescription>Create a new meeting for your team.</DialogDescription>
            </DialogHeader>
            <MeetingForm />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAdd}>Schedule Meeting</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Meetings</CardTitle>
            <Video className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{meetings.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <Clock className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingMeetings.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Past Meetings</CardTitle>
            <Calendar className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pastMeetings.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="upcoming" className="space-y-4">
        <TabsList>
          <TabsTrigger value="upcoming">
            Upcoming ({upcomingMeetings.length})
          </TabsTrigger>
          <TabsTrigger value="past">
            Past ({pastMeetings.length})
          </TabsTrigger>
          <TabsTrigger value="all">
            All ({meetings.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Meetings</CardTitle>
              <CardDescription>Scheduled meetings in the future</CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingMeetings.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No upcoming meetings</p>
              ) : (
                <MeetingTable data={upcomingMeetings} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="past">
          <Card>
            <CardHeader>
              <CardTitle>Past Meetings</CardTitle>
              <CardDescription>Completed meetings</CardDescription>
            </CardHeader>
            <CardContent>
              {pastMeetings.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No past meetings</p>
              ) : (
                <MeetingTable data={pastMeetings} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle>All Meetings</CardTitle>
              <CardDescription>Complete meeting history</CardDescription>
            </CardHeader>
            <CardContent>
              {meetings.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No meetings scheduled</p>
              ) : (
                <MeetingTable data={meetings} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Meeting</DialogTitle>
            <DialogDescription>Update meeting details.</DialogDescription>
          </DialogHeader>
          <MeetingForm isEdit />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Meeting</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{selectedMeeting?.title}&quot;? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
