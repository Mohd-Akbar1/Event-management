import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Edit3, Plus, Ticket, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { eventService } from '@/services/eventService'
import { ticketService } from '@/services/ticketService'
import { formatDate } from '@/utils/formatters'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { Skeleton } from '@/components/ui/skeleton'

export function TicketManagementPage() {
  const { id } = useParams()
  const { organization } = useAuth()
  const navigate = useNavigate()

  const [event, setEvent] = useState(null)
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingTicket, setEditingTicket] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [quantity, setQuantity] = useState(100)
  const [startDate, setStartDate] = useState('2026-12-08')
  const [endDate, setEndDate] = useState('2027-03-01')
  const [isActive, setIsActive] = useState(true)

  useEffect(() => {
    if (!id || !organization) return
    async function load() {
      setLoading(true)
      const evt = await eventService.getById(id, organization.id)
      if (!evt) {
        toast.error('Event not found')
        navigate('/events')
        return
      }
      const list = await ticketService.listByEvent(evt.id)
      setEvent(evt)
      setTickets(list)
      setEndDate(evt.date || '2027-03-01')
      setLoading(false)
    }
    load()
  }, [id, organization, navigate])

  const openCreateModal = () => {
    setEditingTicket(null)
    setName('')
    setDescription('')
    setQuantity(100)
    setStartDate(new Date().toISOString().slice(0, 10))
    setEndDate(event?.date || '2027-03-01')
    setIsActive(true)
    setModalOpen(true)
  }

  const openEditModal = (tkt) => {
    setEditingTicket(tkt)
    setName(tkt.name)
    setDescription(tkt.description)
    setQuantity(tkt.quantity)
    setStartDate(tkt.registrationStartDate)
    setEndDate(tkt.registrationEndDate)
    setIsActive(tkt.isActive)
    setModalOpen(true)
  }

  const handleSaveTicket = async (e) => {
    e.preventDefault()
    if (!event) return
    if (!name.trim()) {
      toast.error('Ticket name is required')
      return
    }
    if (quantity < 1) {
      toast.error('Quantity must be at least 1')
      return
    }

    try {
      if (editingTicket) {
        const updated = await ticketService.update(editingTicket.id, {
          name: name.trim(),
          description: description.trim(),
          quantity: Number(quantity),
          registrationStartDate: startDate,
          registrationEndDate: endDate,
          isActive,
        })
        setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
        toast.success(`Updated "${updated.name}"`)
      } else {
        const created = await ticketService.create(event.id, {
          name: name.trim(),
          description: description.trim(),
          quantity: Number(quantity),
          registrationStartDate: startDate,
          registrationEndDate: endDate,
          isActive,
        })
        setTickets((prev) => [...prev, created])
        toast.success(`Created "${created.name}"`)
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save ticket')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await ticketService.remove(deleteTarget.id)
      setTickets((prev) => prev.filter((t) => t.id !== deleteTarget.id))
      toast.success(`Deleted "${deleteTarget.name}"`)
      setDeleteTarget(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete ticket')
    }
  }

  const totalCapacity = tickets.reduce((acc, t) => acc + t.quantity, 0)
  const totalRegistered = tickets.reduce((acc, t) => acc + t.registeredCount, 0)
  const totalRemaining = Math.max(0, totalCapacity - totalRegistered)

  if (loading || !event) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16 rounded-xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/events/${event.id}/registrations`)}
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-xl font-bold text-[#202438]">Ticket Categories</h1>
            <p className="text-xs text-[#777F91]">
              {event.name} • All registrations are free
            </p>
          </div>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Create Ticket Category
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium uppercase text-[#777F91]">Total Capacity</p>
            <p className="mt-1.5 text-2xl font-bold text-[#202438]">{totalCapacity} seats</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium uppercase text-[#777F91]">Seats Claimed</p>
            <p className="mt-1.5 text-2xl font-bold text-[#6758E8]">{totalRegistered} seats</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium uppercase text-[#777F91]">Remaining Seats</p>
            <p className="mt-1.5 text-2xl font-bold text-[#16A34A]">{totalRemaining} seats</p>
          </CardContent>
        </Card>
      </div>

      {tickets.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No ticket categories yet"
          description="Create at least one free ticket tier so participants can register for your event."
          action={
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Create Ticket Category
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tickets.map((tkt) => {
            const remaining = ticketService.getRemainingSeats(tkt)
            const pct =
              tkt.quantity > 0
                ? Math.min(100, Math.round((tkt.registeredCount / tkt.quantity) * 100))
                : 0
            const availability = ticketService.isTicketAvailable(tkt)

            return (
              <Card key={tkt.id} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge variant="default" className="mb-2">
                        Free Pass
                      </Badge>
                      <CardTitle className="text-base">{tkt.name}</CardTitle>
                    </div>
                    <Badge variant={availability.available ? 'success' : 'secondary'}>
                      {availability.available ? 'Active' : availability.reason}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">{tkt.description}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#777F91] flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {tkt.registeredCount} / {tkt.quantity} claimed
                      </span>
                      <span className="font-semibold text-[#202438]">{remaining} left</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF0F6]">
                      <div
                        className="h-full rounded-full bg-[#6758E8] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-lg bg-[#F5F6FA] px-3 py-2 text-[11px] text-[#777F91]">
                    Window: {formatDate(tkt.registrationStartDate)} –{' '}
                    {formatDate(tkt.registrationEndDate)}
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs"
                      onClick={() => openEditModal(tkt)}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 text-xs text-[#EF4444]"
                      onClick={() => setDeleteTarget(tkt)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingTicket ? 'Edit Ticket Category' : 'New Ticket Category'}
            </DialogTitle>
            <DialogDescription>
              All tickets are free. Set capacity and registration dates.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveTicket} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Ticket Name *</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., General Admission, Student Pass, VIP"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What does this pass include?"
                className="min-h-[70px]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Quantity *</Label>
                <Input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>End Date</Label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <label className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2.5 text-sm cursor-pointer">
              <span>Accepting registrations</span>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </label>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingTicket ? 'Save Changes' : 'Create Ticket'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete ticket category?"
        description={`Remove "${deleteTarget?.name}" from this event?`}
        confirmLabel="Delete Ticket"
        onConfirm={handleDelete}
      />
    </div>
  )
}
