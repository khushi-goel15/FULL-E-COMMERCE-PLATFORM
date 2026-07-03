'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Plus, Pencil, Trash2, Star, Check,
  Home, Briefcase, MapPinned, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { cn, generateId } from '@/utils';
import type { Address } from '@/types';

const LABEL_OPTIONS = [
  { value: 'Home', icon: Home },
  { value: 'Office', icon: Briefcase },
  { value: 'Other', icon: MapPinned },
];

const COUNTRIES = [
  'United States', 'United Kingdom', 'Canada', 'Australia',
  'Germany', 'France', 'Italy', 'Spain', 'Japan', 'India',
  'Brazil', 'Mexico', 'Netherlands', 'Sweden', 'Singapore',
  'United Arab Emirates',
];

function EmptyAddressForm(): Address {
  return {
    id: '',
    label: 'Home',
    firstName: '',
    lastName: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    phone: '',
    isDefault: false,
  };
}

function AddressForm({
  address,
  onSave,
  onCancel,
  isEdit,
}: {
  address: Address;
  onSave: (addr: Address) => void;
  onCancel: () => void;
  isEdit: boolean;
}) {
  const [form, setForm] = useState<Address>(address);

  const updateField = (field: keyof Address, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      id: form.id || generateId(),
    });
  };

  const isValid = form.firstName && form.lastName && form.street && form.city && form.state && form.zipCode && form.phone;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2">
        {LABEL_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateField('label', opt.value)}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-medium transition-all',
                form.label === opt.value
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-input bg-background text-muted-foreground hover:border-muted-foreground/30'
              )}
            >
              <Icon className="h-4 w-4" />
              {opt.value}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="af-firstName">First Name</Label>
          <Input
            id="af-firstName"
            value={form.firstName}
            onChange={(e) => updateField('firstName', e.target.value)}
            placeholder="John"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="af-lastName">Last Name</Label>
          <Input
            id="af-lastName"
            value={form.lastName}
            onChange={(e) => updateField('lastName', e.target.value)}
            placeholder="Doe"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="af-phone">Phone Number</Label>
        <Input
          id="af-phone"
          value={form.phone}
          onChange={(e) => updateField('phone', e.target.value)}
          placeholder="+1 (555) 123-4567"
          type="tel"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="af-street">Street Address</Label>
        <Input
          id="af-street"
          value={form.street}
          onChange={(e) => updateField('street', e.target.value)}
          placeholder="123 Main Street"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="af-city">City</Label>
          <Input
            id="af-city"
            value={form.city}
            onChange={(e) => updateField('city', e.target.value)}
            placeholder="San Francisco"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="af-state">State</Label>
          <Input
            id="af-state"
            value={form.state}
            onChange={(e) => updateField('state', e.target.value)}
            placeholder="CA"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="af-zip">ZIP Code</Label>
          <Input
            id="af-zip"
            value={form.zipCode}
            onChange={(e) => updateField('zipCode', e.target.value)}
            placeholder="94105"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="af-country">Country</Label>
        <Select
          value={form.country}
          onValueChange={(val) => updateField('country', val)}
        >
          <SelectTrigger id="af-country">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Checkbox
          id="af-default"
          checked={form.isDefault}
          onCheckedChange={(checked) => updateField('isDefault', checked === true)}
        />
        <Label htmlFor="af-default" className="text-sm font-normal cursor-pointer">
          Set as default address
        </Label>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!isValid}>
          {isEdit ? 'Update Address' : 'Add Address'}
        </Button>
      </div>
    </form>
  );
}

function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
}: {
  address: Address;
  onEdit: (addr: Address) => void;
  onDelete: (id: string) => void;
  onSetDefault: (id: string) => void;
}) {
  const LabelIcon = LABEL_OPTIONS.find((l) => l.value === address.label)?.icon ?? MapPin;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        'relative rounded-xl border bg-card p-4 sm:p-5 transition-all hover:shadow-md',
        address.isDefault && 'ring-1 ring-primary/30'
      )}
    >
      {address.isDefault && (
        <div className="absolute right-3 top-3">
          <Badge variant="default" className="gap-1 text-[10px]">
            <Star className="h-3 w-3 fill-current" />
            Default
          </Badge>
        </div>
      )}

      <div className="flex items-start gap-3">
        <div className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
          address.isDefault ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
        )}>
          <LabelIcon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-foreground">{address.label}</p>
          </div>
          <p className="mt-1 text-sm text-foreground">
            {address.firstName} {address.lastName}
          </p>
          <p className="text-sm text-muted-foreground">{address.street}</p>
          <p className="text-sm text-muted-foreground">
            {address.city}, {address.state} {address.zipCode}
          </p>
          <p className="text-sm text-muted-foreground">{address.country}</p>
          <p className="text-sm text-muted-foreground">{address.phone}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t pt-3">
        <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => onEdit(address)}>
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </Button>

        {!address.isDefault && (
          <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => onSetDefault(address.id)}>
            <Star className="h-3.5 w-3.5" />
            Set as Default
          </Button>
        )}

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1.5 ml-auto text-destructive hover:text-destructive">
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Address</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this address? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDelete(address.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </motion.div>
  );
}

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([
    {
      id: 'addr-1',
      label: 'Home',
      firstName: 'John',
      lastName: 'Doe',
      street: '123 Main Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105',
      country: 'United States',
      phone: '+1 (555) 123-4567',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Office',
      firstName: 'John',
      lastName: 'Doe',
      street: '456 Market Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94107',
      country: 'United States',
      phone: '+1 (555) 987-6543',
      isDefault: false,
    },
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const handleSave = (addr: Address) => {
    if (addr.isDefault) {
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: a.id === addr.id }))
      );
    }

    setAddresses((prev) => {
      const existing = prev.findIndex((a) => a.id === addr.id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = addr;
        return updated;
      }
      return [...prev, addr];
    });

    setIsDialogOpen(false);
    setEditingAddress(null);
  };

  const handleDelete = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSetDefault = (id: string) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
  };

  const handleEdit = (addr: Address) => {
    setEditingAddress(addr);
    setIsDialogOpen(true);
  };

  const handleAddNew = () => {
    setEditingAddress(null);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Address Book</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your shipping and billing addresses
          </p>
        </div>
        <Button onClick={handleAddNew} className="gap-1.5 shrink-0">
          <Plus className="h-4 w-4" />
          Add New Address
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingAddress ? 'Edit Address' : 'Add New Address'}
            </DialogTitle>
          </DialogHeader>
          <AddressForm
            address={editingAddress ?? EmptyAddressForm()}
            onSave={handleSave}
            onCancel={() => {
              setIsDialogOpen(false);
              setEditingAddress(null);
            }}
            isEdit={!!editingAddress}
          />
        </DialogContent>
      </Dialog>

      {addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-10 w-10 text-muted-foreground/60" />}
          title="No addresses saved"
          description="Add a shipping address to make checkout faster."
          actionLabel="Add Address"
          onAction={handleAddNew}
        />
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="grid gap-4 sm:grid-cols-2">
            {addresses.map((addr) => (
              <AddressCard
                key={addr.id}
                address={addr}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onSetDefault={handleSetDefault}
              />
            ))}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}
