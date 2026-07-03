'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Shield,
  Lock,
  Truck,
  CreditCard,
  Package,
  ArrowRight,
  ShoppingBag,
  Loader2,
  MapPin,
  CreditCard as CreditCardIcon,
  Sparkles,
  CheckCircle2,
  ScanLine,
  Wallet,
  Smartphone,
  PenLine,
  FileText,
  X,
  Eye,
  EyeOff,
  Gift,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  RadioGroup, RadioGroupItem
} from '@/components/ui/radio-group';
import { useCartStore } from '@/store/cart-store';
import { cn, formatPrice } from '@/utils';
import {
  FREE_SHIPPING_THRESHOLD,
  TAX_RATE,
  PRODUCT_PLACEHOLDER_IMAGE,
  DELIVERY_OPTIONS,
  COUNTRY_CODES,
} from '@/constants';

const STEPS = [
  { id: 'shipping', label: 'Shipping', icon: MapPin },
  { id: 'payment', label: 'Payment', icon: CreditCardIcon },
  { id: 'review', label: 'Review', icon: FileText },
  { id: 'confirmation', label: 'Confirmation', icon: CheckCircle2 },
] as const;

type StepId = (typeof STEPS)[number]['id'];

const shippingSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(50),
  lastName: z.string().min(1, 'Last name is required').max(50),
  street: z.string().min(1, 'Street address is required').max(100),
  apt: z.string().max(50).optional(),
  city: z.string().min(1, 'City is required').max(50),
  state: z.string().min(1, 'State is required').max(50),
  zipCode: z
    .string()
    .min(1, 'ZIP code is required')
    .regex(/^\d{5}(-\d{4})?$/, 'Invalid ZIP code'),
  country: z.string().min(1, 'Country is required'),
  phone: z
    .string()
    .min(1, 'Phone is required')
    .regex(/^\+?[\d\s\-()]{7,20}$/, 'Invalid phone number'),
  useAsBilling: z.boolean().default(true),
  saveAddress: z.boolean().default(false),
});

const billingSchema = z.object({
  bFirstName: z.string().min(1, 'First name is required').max(50),
  bLastName: z.string().min(1, 'Last name is required').max(50),
  bStreet: z.string().min(1, 'Street address is required').max(100),
  bApt: z.string().max(50).optional(),
  bCity: z.string().min(1, 'City is required').max(50),
  bState: z.string().min(1, 'State is required').max(50),
  bZipCode: z
    .string()
    .min(1, 'ZIP code is required')
    .regex(/^\d{5}(-\d{4})?$/, 'Invalid ZIP code'),
  bCountry: z.string().min(1, 'Country is required'),
});

const paymentSchema = z.object({
  method: z.enum(['credit_card', 'paypal', 'apple_pay', 'google_pay']),
  cardNumber: z.string().optional(),
  cardExpiry: z.string().optional(),
  cardCvc: z.string().optional(),
  cardName: z.string().optional(),
  saveCard: z.boolean().default(false),
  sameAsShipping: z.boolean().default(true),
});

const reviewSchema = z.object({
  deliveryOption: z.string().min(1, 'Select a delivery option'),
  giftMessage: z.string().max(500).optional(),
  orderNotes: z.string().max(1000).optional(),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the terms' }),
  }),
});

type ShippingData = z.infer<typeof shippingSchema>;
type BillingData = z.infer<typeof billingSchema>;
type PaymentData = z.infer<typeof paymentSchema>;
type ReviewData = z.infer<typeof reviewSchema>;

interface CheckoutFormData {
  shipping: ShippingData;
  billing: BillingData;
  payment: PaymentData;
  review: ReviewData;
}

const defaultShipping: ShippingData = {
  firstName: '',
  lastName: '',
  street: '',
  apt: '',
  city: '',
  state: '',
  zipCode: '',
  country: 'US',
  phone: '',
  useAsBilling: true,
  saveAddress: false,
};

const defaultBilling: BillingData = {
  bFirstName: '',
  bLastName: '',
  bStreet: '',
  bApt: '',
  bCity: '',
  bState: '',
  bZipCode: '',
  bCountry: 'US',
};

function detectCardType(number: string): {
  name: string;
  color: string;
  prefix: string;
} | null {
  const clean = number.replace(/\s/g, '');
  if (/^4/.test(clean))
    return { name: 'Visa', color: 'text-blue-600', prefix: '4' };
  if (/^5[1-5]/.test(clean))
    return { name: 'Mastercard', color: 'text-orange-600', prefix: '51-55' };
  if (/^3[47]/.test(clean))
    return { name: 'Amex', color: 'text-sky-600', prefix: '34, 37' };
  if (/^6011|^65|^64[4-9]/.test(clean))
    return { name: 'Discover', color: 'text-orange-500', prefix: '6011, 65' };
  return null;
}

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 19);
  const groups: string[] = [];
  for (let i = 0; i < digits.length; i += 4) {
    groups.push(digits.slice(i, i + 4));
  }
  return groups.join(' ');
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

function getExpiryDate(expiry: string): { month: number; year: number } | null {
  const clean = expiry.replace(/\s/g, '');
  const parts = clean.split('/');
  if (parts.length !== 2) return null;
  const month = parseInt(parts[0], 10);
  const year = parseInt(parts[1], 10) + 2000;
  if (month < 1 || month > 12) return null;
  return { month, year };
}

const stepVariants: any = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { type: 'spring' as const, stiffness: 250, damping: 30 },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -300 : 300,
    opacity: 0,
    transition: { duration: 0.2 },
  }),
};

export default function CheckoutPage() {
  const cartItems = useCartStore((s) => s.items);
  const getStoreSubtotal = useCartStore((s) => s.getSubtotal);
  const getStoreDiscount = useCartStore((s) => s.getDiscount);
  const subtotal = getStoreSubtotal();
  const discount = getStoreDiscount();
  const coupon = useCartStore((s) => s.coupon);
  const clearCart = useCartStore((s) => s.clearCart);

  const [currentStep, setCurrentStep] = useState<StepId>('shipping');
  const [stepDirection, setStepDirection] = useState(1);
  const [formData, setFormData] = useState<CheckoutFormData>({
    shipping: defaultShipping,
    billing: defaultBilling,
    payment: { method: 'credit_card', saveCard: false, sameAsShipping: true },
    review: { deliveryOption: 'standard', acceptTerms: false as unknown as true },
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [showBilling, setShowBilling] = useState(false);
  const [cardFocused, setCardFocused] = useState<'number' | 'expiry' | 'cvc' | null>(null);
  const [showCvc, setShowCvc] = useState(false);
  const [fakeOrderNumber, setFakeOrderNumber] = useState('');
  const [animationComplete, setAnimationComplete] = useState(false);

  const activeCartItems = useMemo(() => cartItems.filter((i) => !i.isSaved), [cartItems]);
  const activeCount = activeCartItems.length;

  const stepIndex = STEPS.findIndex((s) => s.id === currentStep);
  const progressPercent = ((stepIndex) / (STEPS.length - 1)) * 100;

  const goToStep = useCallback(
    (step: StepId) => {
      const newIdx = STEPS.findIndex((s) => s.id === step);
      const oldIdx = STEPS.findIndex((s) => s.id === currentStep);
      setStepDirection(newIdx > oldIdx ? 1 : -1);
      setCurrentStep(step);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentStep]
  );

  const shippingForm = useForm<ShippingData>({
    resolver: zodResolver(shippingSchema),
    defaultValues: formData.shipping,
    mode: 'onBlur',
  });

  const billingForm = useForm<BillingData>({
    resolver: zodResolver(billingSchema),
    defaultValues: formData.billing,
    mode: 'onBlur',
  });

  const paymentForm = useForm<PaymentData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: formData.payment,
    mode: 'onBlur',
  });

  const reviewForm = useForm<ReviewData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: formData.review,
    mode: 'onBlur',
  });

  const activeDeliveryOption = currentStep === 'review' || currentStep === 'confirmation'
    ? reviewForm.watch('deliveryOption') || formData.review.deliveryOption
    : formData.review.deliveryOption;
  const shippingCost =
    subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : DELIVERY_OPTIONS.find((d) => d.id === activeDeliveryOption)?.price ?? 0;
  const tax = (subtotal - discount) * TAX_RATE;
  const total = Math.max(0, subtotal + shippingCost + tax - discount);

  useEffect(() => {
    if (currentStep === 'confirmation') {
      const timer = setTimeout(() => setAnimationComplete(true), 1500);
      return () => clearTimeout(timer);
    }
    setAnimationComplete(false);
  }, [currentStep]);

  const handleShippingNext = useCallback(async () => {
    const valid = await shippingForm.trigger();
    if (!valid) {
      toast.error('Please fix the errors in the shipping form');
      return;
    }
    const data = shippingForm.getValues();
    setFormData((prev) => ({
      ...prev,
      shipping: data,
      billing: data.useAsBilling ? prev.billing : billingForm.getValues(),
    }));
    setShowBilling(!data.useAsBilling);
    if (!data.useAsBilling) {
      const bValid = await billingForm.trigger();
      if (!bValid) {
        toast.error('Please fix the billing address errors');
        return;
      }
      setFormData((prev) => ({
        ...prev,
        billing: billingForm.getValues(),
      }));
    }
    goToStep('payment');
  }, [shippingForm, billingForm, goToStep]);

  const handlePaymentNext = useCallback(async () => {
    const valid = await paymentForm.trigger();
    if (!valid) {
      toast.error('Please complete the payment information');
      return;
    }
    const data = paymentForm.getValues();
    if (data.method === 'credit_card') {
      if (!data.cardNumber || data.cardNumber.replace(/\s/g, '').length < 13) {
        toast.error('Please enter a valid card number');
        return;
      }
      if (!data.cardExpiry || data.cardExpiry.replace(/\s/g, '').length < 4) {
        toast.error('Please enter a valid expiry date');
        return;
      }
      if (!data.cardCvc || data.cardCvc.length < 3) {
        toast.error('Please enter a valid CVC');
        return;
      }
    }
    setFormData((prev) => ({ ...prev, payment: data }));
    goToStep('review');
  }, [paymentForm, goToStep]);

  const handlePlaceOrder = useCallback(async () => {
    const valid = await reviewForm.trigger();
    if (!valid) {
      toast.error('Please accept the terms and conditions');
      return;
    }
    const reviewData = reviewForm.getValues();
    setFormData((prev) => ({ ...prev, review: reviewData }));
    setIsProcessing(true);

    await new Promise((r) => setTimeout(r, 2500));

    const orderNum = `NC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    setFakeOrderNumber(orderNum);
    clearCart();
    setIsProcessing(false);
    goToStep('confirmation');
    toast.success('Order placed successfully!');
  }, [reviewForm, clearCart, goToStep]);

  const canGoNext = useMemo(() => {
    if (currentStep === 'shipping') {
      const s = shippingForm.formState;
      return s.isValid && s.dirtyFields.firstName;
    }
    if (currentStep === 'payment') {
      const p = paymentForm.formState;
      return p.isValid;
    }
    return true;
  }, [currentStep, shippingForm.formState, paymentForm.formState]);

  const handleStepClick = useCallback(
    (step: StepId) => {
      const stepIdx = STEPS.findIndex((s) => s.id === step);
      const currentIdx = STEPS.findIndex((s) => s.id === currentStep);
      if (stepIdx < currentIdx) {
        goToStep(step);
      }
    },
    [currentStep, goToStep]
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link
              href="/cart"
              className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Cart
            </Link>
            <h1 className="text-2xl font-bold sm:text-3xl">Checkout</h1>
          </div>
          <div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
            <Lock className="h-4 w-4" />
            Secure Checkout
          </div>
        </div>

        <div className="mb-10">
          <div className="mb-4 flex items-center justify-between">
            {STEPS.slice(0, -1).map((step, idx) => {
              const StepIcon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = STEPS.findIndex((s) => s.id === currentStep) > idx;
              const isClickable = isCompleted;
              return (
                <div key={step.id} className="flex items-center">
                  <button
                    type="button"
                    disabled={!isClickable}
                    onClick={() => isClickable && handleStepClick(step.id)}
                    className={cn(
                      'flex flex-col items-center gap-1.5 transition-all',
                      isClickable && 'cursor-pointer',
                      !isClickable && 'cursor-default'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all',
                        isCompleted &&
                          'border-emerald-500 bg-emerald-500 text-white',
                        isActive &&
                          'border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/25',
                        !isActive &&
                          !isCompleted &&
                          'border-muted-foreground/30 text-muted-foreground'
                      )}
                    >
                      {isCompleted ? (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring' as const, stiffness: 300, damping: 15 }}
                        >
                          <Check className="h-5 w-5" />
                        </motion.div>
                      ) : (
                        <StepIcon className="h-4 w-4" />
                      )}
                    </div>
                    <span
                      className={cn(
                        'hidden text-xs font-medium sm:block',
                        isActive && 'text-primary',
                        isCompleted && 'text-emerald-500',
                        !isActive && !isCompleted && 'text-muted-foreground'
                      )}
                    >
                      {step.label}
                    </span>
                  </button>
                  {idx < STEPS.length - 2 && (
                    <div className="mx-2 h-0.5 w-8 sm:mx-4 sm:w-16 md:w-24 lg:w-32">
                      <div className="relative h-full w-full rounded-full bg-muted">
                        <motion.div
                          initial={{ width: '0%' }}
                          animate={{
                            width: isCompleted ? '100%' : '0%',
                          }}
                          transition={{ duration: 0.4, ease: 'easeInOut' }}
                          className="absolute inset-y-0 left-0 rounded-full bg-emerald-500"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <Progress value={progressPercent} className="h-1 sm:hidden" />
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div className="relative overflow-hidden rounded-xl border bg-card p-6 shadow-sm sm:p-8">
              <AnimatePresence mode="wait" custom={stepDirection}>
                {currentStep === 'shipping' && (
                  <motion.div
                    key="shipping"
                    custom={stepDirection}
                    variants={stepVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                  >
                    <div className="mb-6 flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-primary" />
                      <h2 className="text-xl font-semibold">Shipping Address</h2>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleShippingNext();
                      }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">First Name *</Label>
                          <Input
                            id="firstName"
                            {...shippingForm.register('firstName')}
                            error={shippingForm.formState.errors.firstName?.message}
                            placeholder="John"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName">Last Name *</Label>
                          <Input
                            id="lastName"
                            {...shippingForm.register('lastName')}
                            error={shippingForm.formState.errors.lastName?.message}
                            placeholder="Doe"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="street">Street Address *</Label>
                        <Input
                          id="street"
                          {...shippingForm.register('street')}
                          error={shippingForm.formState.errors.street?.message}
                          placeholder="123 Main Street"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="apt">Apt, Suite, etc. (optional)</Label>
                        <Input
                          id="apt"
                          {...shippingForm.register('apt')}
                          placeholder="Apt 4B"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <div className="space-y-2 sm:col-span-1">
                          <Label htmlFor="city">City *</Label>
                          <Input
                            id="city"
                            {...shippingForm.register('city')}
                            error={shippingForm.formState.errors.city?.message}
                            placeholder="New York"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="state">State *</Label>
                          <Input
                            id="state"
                            {...shippingForm.register('state')}
                            error={shippingForm.formState.errors.state?.message}
                            placeholder="NY"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="zipCode">ZIP Code *</Label>
                          <Input
                            id="zipCode"
                            {...shippingForm.register('zipCode')}
                            error={shippingForm.formState.errors.zipCode?.message}
                            placeholder="10001"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="country">Country *</Label>
                          <Select
                            defaultValue={shippingForm.watch('country')}
                            onValueChange={(v) =>
                              shippingForm.setValue('country', v, { shouldValidate: true })
                            }
                          >
                            <SelectTrigger id="country" className="w-full">
                              <SelectValue placeholder="Select country" />
                            </SelectTrigger>
                            <SelectContent>
                              {COUNTRY_CODES.map((c) => (
                                <SelectItem key={c.code} value={c.code}>
                                  {c.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {shippingForm.formState.errors.country && (
                            <p className="text-xs text-destructive">
                              {shippingForm.formState.errors.country.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone *</Label>
                        <Input
                          id="phone"
                          type="tel"
                          {...shippingForm.register('phone')}
                          error={shippingForm.formState.errors.phone?.message}
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>

                      <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="useAsBilling"
                            checked={shippingForm.watch('useAsBilling')}
                            onCheckedChange={(v) => {
                              shippingForm.setValue('useAsBilling', v === true);
                              if (v) {
                                billingForm.reset(formData.billing);
                                setShowBilling(false);
                              } else {
                                setShowBilling(true);
                              }
                            }}
                          />
                          <Label htmlFor="useAsBilling" className="text-sm font-normal cursor-pointer">
                            Billing address is same as shipping
                          </Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="saveAddress"
                            checked={shippingForm.watch('saveAddress')}
                            onCheckedChange={(v) =>
                              shippingForm.setValue('saveAddress', v === true)
                            }
                          />
                          <Label htmlFor="saveAddress" className="text-sm font-normal cursor-pointer">
                            Save this address to my account
                          </Label>
                        </div>
                      </div>

                      {showBilling && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="space-y-4 rounded-lg border p-4"
                        >
                          <h3 className="text-sm font-semibold">Billing Address</h3>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="bFirstName">First Name *</Label>
                              <Input
                                id="bFirstName"
                                {...billingForm.register('bFirstName')}
                                error={billingForm.formState.errors.bFirstName?.message}
                                placeholder="John"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="bLastName">Last Name *</Label>
                              <Input
                                id="bLastName"
                                {...billingForm.register('bLastName')}
                                error={billingForm.formState.errors.bLastName?.message}
                                placeholder="Doe"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="bStreet">Street Address *</Label>
                            <Input
                              id="bStreet"
                              {...billingForm.register('bStreet')}
                              error={billingForm.formState.errors.bStreet?.message}
                              placeholder="456 Oak Avenue"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="bApt">Apt, Suite, etc. (optional)</Label>
                            <Input
                              id="bApt"
                              {...billingForm.register('bApt')}
                              placeholder="Suite 200"
                            />
                          </div>
                          <div className="grid grid-cols-4 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="bCity">City *</Label>
                              <Input
                                id="bCity"
                                {...billingForm.register('bCity')}
                                error={billingForm.formState.errors.bCity?.message}
                                placeholder="New York"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="bState">State *</Label>
                              <Input
                                id="bState"
                                {...billingForm.register('bState')}
                                error={billingForm.formState.errors.bState?.message}
                                placeholder="NY"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="bZipCode">ZIP Code *</Label>
                              <Input
                                id="bZipCode"
                                {...billingForm.register('bZipCode')}
                                error={billingForm.formState.errors.bZipCode?.message}
                                placeholder="10001"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="bCountry">Country *</Label>
                              <Select
                                defaultValue={billingForm.watch('bCountry')}
                                onValueChange={(v) =>
                                  billingForm.setValue('bCountry', v, { shouldValidate: true })
                                }
                              >
                                <SelectTrigger id="bCountry">
                                  <SelectValue placeholder="Select" />
                                </SelectTrigger>
                                <SelectContent>
                                  {COUNTRY_CODES.map((c) => (
                                    <SelectItem key={c.code} value={c.code}>
                                      {c.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {billingForm.formState.errors.bCountry && (
                                <p className="text-xs text-destructive">
                                  {billingForm.formState.errors.bCountry.message}
                                </p>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}

                      <div className="flex justify-end gap-3 pt-4">
                        <Button
                          type="submit"
                          size="lg"
                          className="gap-2 min-w-[180px]"
                        >
                          Continue to Payment
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {currentStep === 'payment' && (
                  <motion.div
                    key="payment"
                    custom={stepDirection}
                    variants={stepVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                  >
                    <div className="mb-6 flex items-center gap-2">
                      <CreditCardIcon className="h-5 w-5 text-primary" />
                      <h2 className="text-xl font-semibold">Payment Method</h2>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handlePaymentNext();
                      }}
                      className="space-y-5"
                    >
                      <div className="space-y-3">
                        <Label>Select Payment Method</Label>
                        <RadioGroup
                          defaultValue={paymentForm.watch('method')}
                          onValueChange={(v) =>
                            paymentForm.setValue('method', v as any, { shouldValidate: true })
                          }
                          className="grid grid-cols-2 gap-3 sm:grid-cols-4"
                        >
                          {[
                            { value: 'credit_card', label: 'Credit Card', icon: CreditCard },
                            { value: 'paypal', label: 'PayPal', icon: Wallet },
                            { value: 'apple_pay', label: 'Apple Pay', icon: Smartphone },
                            { value: 'google_pay', label: 'Google Pay', icon: ScanLine },
                          ].map((method) => {
                            const Icon = method.icon;
                            const isSelected = paymentForm.watch('method') === method.value;
                            return (
                              <Label
                                key={method.value}
                                className={cn(
                                  'flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-4 text-center transition-all',
                                  isSelected &&
                                    'border-primary bg-primary/5 shadow-sm ring-1 ring-primary',
                                  'hover:border-accent hover:bg-accent/5'
                                )}
                              >
                                <RadioGroupItem
                                  value={method.value}
                                  className="sr-only"
                                />
                                <Icon
                                  className={cn(
                                    'h-6 w-6',
                                    isSelected ? 'text-primary' : 'text-muted-foreground'
                                  )}
                                />
                                <span
                                  className={cn(
                                    'text-xs font-medium',
                                    isSelected ? 'text-primary' : 'text-muted-foreground'
                                  )}
                                >
                                  {method.label}
                                </span>
                              </Label>
                            );
                          })}
                        </RadioGroup>
                      </div>

                      {paymentForm.watch('method') === 'credit_card' && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-4"
                        >
                          <div className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-card to-muted/30 p-5">
                            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/5" />
                            <div className="absolute -bottom-4 -left-4 h-16 w-16 rounded-full bg-accent/5" />
                            <div className="relative space-y-4">
                              <div className="flex items-center justify-between">
                                <div className="space-y-2 flex-1">
                                  <Label htmlFor="cardNumber">Card Number</Label>
                                  <div className="relative">
                                    <Input
                                      id="cardNumber"
                                      placeholder="0000 0000 0000 0000"
                                      value={formatCardNumber(paymentForm.watch('cardNumber') || '')}
                                      onChange={(e) => {
                                        const raw = e.target.value.replace(/\s/g, '');
                                        if (raw.length <= 19) {
                                          paymentForm.setValue('cardNumber', formatCardNumber(raw), {
                                            shouldValidate: true,
                                          });
                                        }
                                      }}
                                      onFocus={() => setCardFocused('number')}
                                      onBlur={() => setCardFocused(null)}
                                      className={cn(
                                        'font-mono text-lg tracking-wider pr-10',
                                        cardFocused === 'number' && 'ring-2 ring-primary'
                                      )}
                                      maxLength={23}
                                    />
                                    <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                                      {detectCardType(paymentForm.watch('cardNumber') || '') && (
                                        <Badge variant="secondary" className="text-[10px]">
                                          {detectCardType(paymentForm.watch('cardNumber') || '')?.name}
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="cardExpiry">Expiry Date</Label>
                                  <Input
                                    id="cardExpiry"
                                    placeholder="MM / YY"
                                    value={formatExpiry(paymentForm.watch('cardExpiry') || '')}
                                    onChange={(e) => {
                                      const raw = e.target.value.replace(/\s/g, '');
                                      if (raw.length <= 4) {
                                        paymentForm.setValue('cardExpiry', formatExpiry(raw), {
                                          shouldValidate: true,
                                        });
                                      }
                                    }}
                                    onFocus={() => setCardFocused('expiry')}
                                    onBlur={() => setCardFocused(null)}
                                    className={cn(
                                      'font-mono',
                                      cardFocused === 'expiry' && 'ring-2 ring-primary'
                                    )}
                                    maxLength={7}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="cardCvc">CVC</Label>
                                  <div className="relative">
                                    <Input
                                      id="cardCvc"
                                      type={showCvc ? 'text' : 'password'}
                                      placeholder="•••"
                                      value={paymentForm.watch('cardCvc') || ''}
                                      onChange={(e) => {
                                        const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                                        paymentForm.setValue('cardCvc', digits, { shouldValidate: true });
                                      }}
                                      onFocus={() => setCardFocused('cvc')}
                                      onBlur={() => setCardFocused(null)}
                                      className={cn(
                                        'font-mono pr-10',
                                        cardFocused === 'cvc' && 'ring-2 ring-primary'
                                      )}
                                      maxLength={4}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setShowCvc(!showCvc)}
                                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                      tabIndex={-1}
                                    >
                                      {showCvc ? (
                                        <EyeOff className="h-4 w-4" />
                                      ) : (
                                        <Eye className="h-4 w-4" />
                                      )}
                                    </button>
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-2">
                                <Label htmlFor="cardName">Name on Card</Label>
                                <Input
                                  id="cardName"
                                  placeholder="John Doe"
                                  {...paymentForm.register('cardName')}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Checkbox
                              id="saveCard"
                              checked={paymentForm.watch('saveCard')}
                              onCheckedChange={(v) =>
                                paymentForm.setValue('saveCard', v === true)
                              }
                            />
                            <Label htmlFor="saveCard" className="text-sm font-normal cursor-pointer">
                              Save card for future purchases
                            </Label>
                          </div>

                          <div className="flex items-center gap-2">
                            <Checkbox
                              id="sameAsShipping"
                              checked={paymentForm.watch('sameAsShipping')}
                              onCheckedChange={(v) =>
                                paymentForm.setValue('sameAsShipping', v === true)
                              }
                            />
                            <Label htmlFor="sameAsShipping" className="text-sm font-normal cursor-pointer">
                              Billing address is same as shipping
                            </Label>
                          </div>

                          {!paymentForm.watch('sameAsShipping') && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              className="rounded-lg border bg-muted/30 p-4"
                            >
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <MapPin className="h-4 w-4" />
                                <span>
                                  {formData.shipping.firstName} {formData.shipping.lastName}
                                </span>
                              </div>
                              <p className="mt-1 text-sm text-muted-foreground">
                                {formData.shipping.street}
                                {formData.shipping.apt && `, ${formData.shipping.apt}`}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {formData.shipping.city}, {formData.shipping.state}{' '}
                                {formData.shipping.zipCode}
                              </p>
                            </motion.div>
                          )}
                        </motion.div>
                      )}

                      {paymentForm.watch('method') !== 'credit_card' && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center gap-3 rounded-lg border bg-muted/30 p-4"
                        >
                          <div className="rounded-full bg-primary/10 p-2">
                            <Shield className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">
                              {paymentForm.watch('method') === 'paypal'
                                ? 'PayPal'
                                : paymentForm.watch('method') === 'apple_pay'
                                ? 'Apple Pay'
                                : 'Google Pay'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              You will be redirected to complete payment securely.
                            </p>
                          </div>
                        </motion.div>
                      )}

                      <div className="flex items-center justify-between pt-4">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => goToStep('shipping')}
                          className="gap-2"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Back to Shipping
                        </Button>
                        <Button
                          type="submit"
                          size="lg"
                          className="gap-2 min-w-[180px]"
                        >
                          Continue to Review
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {currentStep === 'review' && (
                  <motion.div
                    key="review"
                    custom={stepDirection}
                    variants={stepVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                  >
                    <div className="mb-6 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <h2 className="text-xl font-semibold">Order Review</h2>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handlePlaceOrder();
                      }}
                      className="space-y-6"
                    >
                      <div className="rounded-lg border bg-card p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                            <h3 className="text-sm font-semibold">
                              Items ({activeCount})
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => goToStep('shipping')}
                            className="text-xs text-primary hover:underline"
                          >
                            Edit
                          </button>
                        </div>
                        <div className="divide-y">
                          {activeCartItems.map((item) => {
                            const price = item.variant?.price ?? item.product.price;
                            const image = item.product.images[0]?.url ?? PRODUCT_PLACEHOLDER_IMAGE;
                            return (
                              <div key={item.id} className="flex items-center gap-3 py-2">
                                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                                  <Image
                                    src={image}
                                    alt={item.product.name}
                                    fill
                                    className="object-cover"
                                    sizes="48px"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-medium">
                                    {item.product.name}
                                  </p>
                                  {item.variant && (
                                    <p className="text-xs text-muted-foreground">
                                      {item.variant.color && `${item.variant.color}`}
                                      {item.variant.color && item.variant.size && ' / '}
                                      {item.variant.size && `Size ${item.variant.size}`}
                                    </p>
                                  )}
                                  <p className="text-xs text-muted-foreground">
                                    Qty: {item.quantity}
                                  </p>
                                </div>
                                <p className="text-sm font-semibold tabular-nums">
                                  {formatPrice(price * item.quantity)}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-lg border bg-card p-4">
                          <div className="mb-2 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              <h3 className="text-sm font-semibold">Shipping Address</h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => goToStep('shipping')}
                              className="text-xs text-primary hover:underline"
                            >
                              Edit
                            </button>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            <p className="font-medium text-foreground">
                              {formData.shipping.firstName} {formData.shipping.lastName}
                            </p>
                            <p>{formData.shipping.street}</p>
                            {formData.shipping.apt && <p>{formData.shipping.apt}</p>}
                            <p>
                              {formData.shipping.city}, {formData.shipping.state}{' '}
                              {formData.shipping.zipCode}
                            </p>
                            <p>{formData.shipping.phone}</p>
                          </div>
                        </div>

                        <div className="rounded-lg border bg-card p-4">
                          <div className="mb-2 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <CreditCardIcon className="h-4 w-4 text-muted-foreground" />
                              <h3 className="text-sm font-semibold">Payment</h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => goToStep('payment')}
                              className="text-xs text-primary hover:underline"
                            >
                              Edit
                            </button>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            <p className="font-medium text-foreground capitalize">
                              {paymentForm.watch('method').replace(/_/g, ' ')}
                            </p>
                            {paymentForm.watch('method') === 'credit_card' && (
                              <p>
                                •••• {paymentForm.watch('cardNumber')?.replace(/\s/g, '').slice(-4) || '0000'}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3 rounded-lg border bg-card p-4">
                        <h3 className="text-sm font-semibold">Delivery Option</h3>
                        <RadioGroup
                          defaultValue={formData.review.deliveryOption}
                          onValueChange={(v) =>
                            reviewForm.setValue('deliveryOption', v, { shouldValidate: true })
                          }
                          className="space-y-2"
                        >
                          {DELIVERY_OPTIONS.map((option) => {
                            const isFree = option.price === 0;
                            return (
                              <Label
                                key={option.id}
                                className={cn(
                                  'flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-all hover:bg-accent/5',
                                  formData.review.deliveryOption === option.id &&
                                    'border-primary bg-primary/5 ring-1 ring-primary'
                                )}
                              >
                                <RadioGroupItem value={option.id} />
                                <div className="flex flex-1 items-center justify-between">
                                  <div>
                                    <p className="text-sm font-medium">{option.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {option.description}
                                    </p>
                                  </div>
                                  <p className="text-sm font-semibold tabular-nums">
                                    {isFree ? (
                                      <Badge variant="success">Free</Badge>
                                    ) : (
                                      formatPrice(option.price)
                                    )}
                                  </p>
                                </div>
                              </Label>
                            );
                          })}
                        </RadioGroup>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="giftMessage" className="flex items-center gap-2">
                            <Gift className="h-4 w-4 text-muted-foreground" />
                            Gift Message (optional)
                          </Label>
                          <textarea
                            id="giftMessage"
                            {...reviewForm.register('giftMessage')}
                            rows={3}
                            placeholder="Add a personal message..."
                            className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
                            maxLength={500}
                          />
                          <p className="text-xs text-muted-foreground text-right">
                            {reviewForm.watch('giftMessage')?.length || 0}/500
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="orderNotes" className="flex items-center gap-2">
                            <PenLine className="h-4 w-4 text-muted-foreground" />
                            Order Notes (optional)
                          </Label>
                          <textarea
                            id="orderNotes"
                            {...reviewForm.register('orderNotes')}
                            rows={3}
                            placeholder="Special instructions..."
                            className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
                            maxLength={1000}
                          />
                          <p className="text-xs text-muted-foreground text-right">
                            {reviewForm.watch('orderNotes')?.length || 0}/1000
                          </p>
                        </div>
                      </div>

                      <div className="rounded-lg border bg-muted/30 p-4">
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Subtotal</span>
                            <span className="font-medium tabular-nums">{formatPrice(subtotal)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Shipping</span>
                            <span className={cn('font-medium tabular-nums', shippingCost === 0 && 'text-emerald-500')}>
                              {shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Estimated Tax</span>
                            <span className="font-medium tabular-nums">{formatPrice(tax)}</span>
                          </div>
                          {coupon && discount > 0 && (
                            <div className="flex justify-between text-emerald-500">
                              <span>Discount ({coupon.code})</span>
                              <span className="tabular-nums">-{formatPrice(discount)}</span>
                            </div>
                          )}
                          <Separator />
                          <div className="flex justify-between text-base">
                            <span className="font-semibold">Total</span>
                            <span className="text-lg font-bold tabular-nums">{formatPrice(total)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <Checkbox
                          id="acceptTerms"
                          checked={reviewForm.watch('acceptTerms') as boolean}
                          onCheckedChange={(v) =>
                            reviewForm.setValue('acceptTerms', v === true ? (true as const) : (false as unknown as true), {
                              shouldValidate: true,
                            })
                          }
                        />
                        <div>
                          <Label htmlFor="acceptTerms" className="text-sm font-normal cursor-pointer leading-relaxed">
                            I agree to the{' '}
                            <Link href="/terms" className="text-primary hover:underline">
                              Terms & Conditions
                            </Link>{' '}
                            and{' '}
                            <Link href="/privacy" className="text-primary hover:underline">
                              Privacy Policy
                            </Link>
                          </Label>
                          {reviewForm.formState.errors.acceptTerms && (
                            <p className="mt-1 text-xs text-destructive">
                              {reviewForm.formState.errors.acceptTerms.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => goToStep('payment')}
                          className="gap-2"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Back to Payment
                        </Button>
                        <Button
                          type="submit"
                          size="xl"
                          disabled={isProcessing}
                          className="gap-2 min-w-[200px] bg-gradient-to-r from-primary via-purple-500 to-accent text-white shadow-lg shadow-primary/25 transition-all hover:opacity-90 hover:shadow-xl"
                        >
                          {isProcessing ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <Lock className="h-4 w-4" />
                              Place Order
                              <ArrowRight className="h-4 w-4" />
                            </>
                          )}
                        </Button>
                      </div>

                      <div className="flex items-center justify-center gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                        <Shield className="h-4 w-4" />
                        Your order is secure. All transactions are encrypted.
                      </div>
                    </form>
                  </motion.div>
                )}

                {currentStep === 'confirmation' && (
                  <motion.div
                    key="confirmation"
                    custom={stepDirection}
                    variants={stepVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="py-8 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: 'spring' as const,
                        stiffness: 200,
                        damping: 15,
                        delay: 0.1,
                      }}
                      className="mx-auto mb-6 flex h-24 w-24 items-center justify-center"
                    >
                      <div className="relative">
                        <motion.div
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.8, delay: 0.3, ease: 'easeInOut' }}
                          className="absolute inset-0"
                        >
                          <svg
                            viewBox="0 0 100 100"
                            className="h-24 w-24"
                          >
                            <motion.circle
                              cx="50"
                              cy="50"
                              r="45"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              className="text-emerald-500"
                              initial={{ pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.6, delay: 0.2 }}
                            />
                            <motion.path
                              d="M30 50 L45 65 L70 35"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="text-emerald-500"
                              initial={{ pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.5, delay: 0.7 }}
                            />
                          </svg>
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.9 }}
                          className="absolute inset-0 flex items-center justify-center"
                        >
                          <Sparkles className="h-8 w-8 text-emerald-500" />
                        </motion.div>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                    >
                      <h2 className="mb-2 text-2xl font-bold">Order Confirmed!</h2>
                      <p className="mb-1 text-muted-foreground">
                        Thank you for your purchase. You&apos;ll receive an email confirmation shortly.
                      </p>

                      <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-mono font-medium">{fakeOrderNumber}</span>
                      </div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={animationComplete ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.8 }}
                        className="mx-auto mt-8 max-w-md space-y-3 rounded-xl border bg-card p-5 text-left"
                      >
                        <h3 className="text-sm font-semibold">Order Summary</h3>
                        <div className="space-y-2 text-sm">
                          {activeCartItems.slice(0, 3).map((item) => {
                            const price = item.variant?.price ?? item.product.price;
                            return (
                              <div key={item.id} className="flex justify-between">
                                <span className="text-muted-foreground truncate max-w-[200px]">
                                  {item.product.name} x{item.quantity}
                                </span>
                                <span className="font-medium tabular-nums">
                                  {formatPrice(price * item.quantity)}
                                </span>
                              </div>
                            );
                          })}
                          {activeCartItems.length > 3 && (
                            <p className="text-xs text-muted-foreground">
                              +{activeCartItems.length - 3} more item
                              {activeCartItems.length - 3 !== 1 ? 's' : ''}
                            </p>
                          )}
                          <Separator />
                          <div className="flex justify-between font-semibold">
                            <span>Total Paid</span>
                            <span className="text-lg font-bold tabular-nums">{formatPrice(total)}</span>
                          </div>
                        </div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={animationComplete ? { opacity: 1 } : {}}
                        transition={{ delay: 1 }}
                        className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
                      >
                        <Button size="lg" asChild className="gap-2 min-w-[180px]">
                          <Link href="/products">
                            <ShoppingBag className="h-4 w-4" />
                            Continue Shopping
                          </Link>
                        </Button>
                        <Button
                          size="lg"
                          variant="outline"
                          asChild
                          className="gap-2 min-w-[180px]"
                        >
                          <Link href={`/account/orders`}>
                            <FileText className="h-4 w-4" />
                            View Order
                          </Link>
                        </Button>
                      </motion.div>

                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={animationComplete ? { opacity: 1 } : {}}
                        transition={{ delay: 1.2 }}
                        className="mt-6 text-xs text-muted-foreground"
                      >
                        A confirmation email has been sent to your email address.
                      </motion.p>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="sticky top-24 space-y-4">
              <div className="rounded-xl border bg-card p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold">Order Summary</h3>
                <div className="space-y-3">
                  {activeCartItems.slice(0, 4).map((item) => {
                    const price = item.variant?.price ?? item.product.price;
                    const image = item.product.images[0]?.url ?? PRODUCT_PLACEHOLDER_IMAGE;
                    return (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                          <Image
                            src={image}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-xs font-semibold tabular-nums">
                          {formatPrice(price * item.quantity)}
                        </p>
                      </div>
                    );
                  })}
                  {activeCartItems.length > 4 && (
                    <p className="text-xs text-muted-foreground text-center">
                      +{activeCartItems.length - 4} more item{activeCartItems.length - 4 !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
                <Separator className="my-3" />
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium tabular-nums">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className={cn('font-medium tabular-nums', shippingCost === 0 && 'text-emerald-500')}>
                      {shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax</span>
                    <span className="font-medium tabular-nums">{formatPrice(tax)}</span>
                  </div>
                  {coupon && discount > 0 && (
                    <div className="flex justify-between text-emerald-500">
                      <span>Discount</span>
                      <span className="tabular-nums">-{formatPrice(discount)}</span>
                    </div>
                  )}
                </div>
                <Separator className="my-3" />
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="text-lg font-bold tabular-nums">{formatPrice(total)}</span>
                </div>
              </div>

              {currentStep !== 'confirmation' && (
                <div className="rounded-xl border bg-card p-5 shadow-sm">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Why Shop With Us?
                  </h3>
                  <div className="space-y-2.5">
                    {[
                      { icon: Lock, label: 'Secure SSL encryption' },
                      { icon: Truck, label: 'Free shipping over $75' },
                      { icon: Package, label: '30-day free returns' },
                      { icon: Shield, label: '1-year warranty' },
                      { icon: HeadphonesIcon, label: '24/7 customer support' },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div key={item.label} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Icon className="h-3.5 w-3.5 text-primary" />
                          {item.label}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-center gap-3 rounded-xl border bg-card p-3">
                <div className="h-5 w-8 rounded border bg-muted/50" />
                <div className="h-5 w-8 rounded border bg-muted/50" />
                <div className="h-5 w-8 rounded border bg-muted/50" />
                <div className="h-5 w-8 rounded border bg-muted/50" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeadphonesIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
    </svg>
  );
}
