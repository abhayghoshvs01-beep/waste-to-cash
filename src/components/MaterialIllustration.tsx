import React, { useState } from 'react';
import {
  Archive,
  Box,
  Coins,
  Container,
  Cpu,
  Cylinder,
  FileText,
  Layers,
  Milk,
  Newspaper,
  Package,
  Recycle,
  Shield,
  Wrench,
} from 'lucide-react';
import { MaterialCategory, MaterialItem } from '../types/waste';

const CATEGORY_SURFACE: Record<
  MaterialCategory,
  { bg: string; iconColor: string; stroke: string }
> = {
  Plastics: {
    bg: 'bg-[#ECFDF5]',
    iconColor: 'text-[#059669]',
    stroke: '#059669',
  },
  Paper: {
    bg: 'bg-[#FEFCE8]',
    iconColor: 'text-[#A16207]',
    stroke: '#CA8A04',
  },
  Metals: {
    bg: 'bg-[#F0F5F1]',
    iconColor: 'text-[#14532D]',
    stroke: '#14532D',
  },
  Glass: {
    bg: 'bg-[#F0FDF4]',
    iconColor: 'text-[#15803D]',
    stroke: '#15803D',
  },
};

export function MaterialIllustration({
  iconKey,
  category,
  size = 'md',
}: {
  iconKey: MaterialItem['iconKey'];
  category: MaterialCategory;
  size?: 'sm' | 'md' | 'lg';
}) {
  const palette = CATEGORY_SURFACE[category];
  const dims =
    size === 'sm' ? 'w-10 h-10 rounded-lg' : size === 'lg' ? 'w-14 h-14 rounded-xl' : 'w-12 h-12 rounded-xl';
  const iconDims = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-7 h-7' : 'w-6 h-6';

  const renderIcon = () => {
    switch (iconKey) {
      case 'bottle':
        return <Milk className={iconDims} />;
      case 'jug':
        return <Container className={iconDims} />;
      case 'plastic':
        return <Package className={iconDims} />;
      case 'newspaper':
        return <Newspaper className={iconDims} />;
      case 'box':
        return <Box className={iconDims} />;
      case 'document':
        return <FileText className={iconDims} />;
      case 'iron':
        return <Wrench className={iconDims} />;
      case 'steel':
        return <Layers className={iconDims} />;
      case 'stainless':
        return <Shield className={iconDims} />;
      case 'aluminium':
        return <Archive className={iconDims} />;
      case 'can':
        return <Cylinder className={iconDims} />;
      case 'copper':
        return <Cpu className={iconDims} />;
      case 'brass':
        return <Coins className={iconDims} />;
      case 'glass':
      default:
        return <Recycle className={iconDims} />;
    }
  };

  return (
    <div
      className={`${dims} ${palette.bg} ${palette.iconColor} border border-[#E2EBE4] flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      {renderIcon()}
    </div>
  );
}

export function SafeMediaImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`bg-gradient-to-br from-[#14532D] via-[#166534] to-[#065F46] text-white flex flex-col items-center justify-center p-8 text-center ${className}`}
      >
        <Recycle className="w-12 h-12 text-[#FACC15] mb-3" />
        <p className="font-display font-semibold text-lg">{fallbackTitle}</p>
        {fallbackSubtitle && (
          <p className="text-sm text-emerald-100 mt-1 max-w-xs">{fallbackSubtitle}</p>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
