'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, ShoppingBag, Share2, Plus, Trash2,
  FolderPlus, X, Check, Copy, ExternalLink, Package
} from 'lucide-react';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCartStore } from '@/store/cart-store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/shared/EmptyState';
import { cn, formatPrice, calculateDiscount } from '@/utils';
import type { Product } from '@/types';

function WishlistProductCard({
  product,
  onRemove,
  onMoveToCart,
  collections,
  onMoveToCollection,
}: {
  product: Product;
  onRemove: (id: string) => void;
  onMoveToCart: (product: Product) => void;
  collections: { id: string; name: string }[];
  onMoveToCollection: (productId: string, collectionId: string) => void;
}) {
  const [isAdded, setIsAdded] = useState(false);
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount ? calculateDiscount(product.price, product.compareAtPrice!) : 0;

  const handleAddToCart = () => {
    onMoveToCart(product);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group relative overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        <div className="flex h-full items-center justify-center text-muted-foreground/40">
          <Package className="h-16 w-16" />
        </div>

        {hasDiscount && (
          <Badge variant="destructive" className="absolute left-2 top-2">
            -{discountPercent}%
          </Badge>
        )}

        <div className="absolute right-2 top-2 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => onRemove(product.id)}
            className="flex items-center justify-center rounded-full bg-background/80 p-2 text-muted-foreground shadow-sm backdrop-blur-sm transition-all hover:bg-background hover:text-destructive"
            aria-label="Remove from wishlist"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="p-4">
        <p className="text-xs text-muted-foreground">{product.brand.name}</p>
        <h3 className="mt-1 text-sm font-semibold text-foreground line-clamp-2">{product.name}</h3>

        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-base font-bold text-foreground">
            {formatPrice(product.price, product.currency)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-muted-foreground line-through">
              {formatPrice(product.compareAtPrice!, product.currency)}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Button
            size="sm"
            className="flex-1 gap-1.5"
            onClick={handleAddToCart}
            disabled={isAdded}
          >
            {isAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                Move to Cart
              </>
            )}
          </Button>

          {collections.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon-sm">
                  <FolderPlus className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {collections.map((col) => (
                  <DropdownMenuItem key={col.id} onClick={() => onMoveToCollection(product.id, col.id)}>
                    <FolderPlus className="mr-2 h-4 w-4" />
                    Move to {col.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function WishlistPage() {
  const {
    items, collections, removeItem,
    clearWishlist, createCollection, moveToCollection,
  } = useWishlistStore();
  const addItem = useCartStore((s) => s.addItem);

  const [activeCollection, setActiveCollection] = useState<string | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [isShared, setIsShared] = useState(false);

  const displayItems = useMemo(() => {
    if (!activeCollection) return items;
    const collection = collections.find((c) => c.id === activeCollection);
    if (!collection) return items;
    return collection.items;
  }, [items, collections, activeCollection]);

  const handleCreateCollection = () => {
    if (newCollectionName.trim()) {
      createCollection(newCollectionName.trim());
      setNewCollectionName('');
      setIsCreateDialogOpen(false);
    }
  };

  const handleShare = async () => {
    const wishlistData = items.map((item) => item.product.name).join('\n');
    const text = `My NovaCommerce Wishlist:\n\n${wishlistData}`;

    if (navigator.share) {
      await navigator.share({ title: 'My Wishlist', text });
    } else {
      await navigator.clipboard.writeText(text);
      setIsShared(true);
      setTimeout(() => setIsShared(false), 2000);
    }
  };

  const handleMoveToCart = (product: Product) => {
    addItem(product);
    removeItem(product.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">My Wishlist</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {items.length} item{items.length !== 1 ? 's' : ''} saved
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5">
                <Plus className="h-4 w-4" />
                Create Collection
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Collection</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <Input
                  placeholder="Collection name..."
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateCollection()}
                  autoFocus
                />
                <div className="flex justify-end gap-2">
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button onClick={handleCreateCollection} disabled={!newCollectionName.trim()}>
                    Create
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleShare}>
            {isShared ? (
              <>
                <Check className="h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                Share
              </>
            )}
          </Button>

          {items.length > 0 && (
            <Button variant="ghost" size="sm" className="gap-1.5 text-destructive" onClick={clearWishlist}>
              <Trash2 className="h-4 w-4" />
              Clear All
            </Button>
          )}
        </div>
      </div>

      {collections.length > 0 && (
        <div className="flex gap-1 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          <button
            type="button"
            onClick={() => setActiveCollection(null)}
            className={cn(
              'shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-all',
              !activeCollection
                ? 'bg-foreground text-background shadow-sm'
                : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
            )}
          >
            All Items ({items.length})
          </button>
          {collections.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => setActiveCollection(col.id)}
              className={cn(
                'shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-all',
                activeCollection === col.id
                  ? 'bg-foreground text-background shadow-sm'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
              )}
            >
              {col.name} ({col.items.length})
            </button>
          ))}
        </div>
      )}

      {displayItems.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-10 w-10 text-muted-foreground/60" />}
          title="Your wishlist is empty"
          description={
            activeCollection
              ? 'This collection has no items yet. Add items from your main wishlist.'
              : 'Save your favorite items to your wishlist and come back to them later.'
          }
          actionLabel="Browse Products"
          actionHref="/products"
        />
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {displayItems.map((item) => (
              <WishlistProductCard
                key={item.id}
                product={item.product}
                onRemove={removeItem}
                onMoveToCart={handleMoveToCart}
                collections={collections}
                onMoveToCollection={moveToCollection}
              />
            ))}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}
