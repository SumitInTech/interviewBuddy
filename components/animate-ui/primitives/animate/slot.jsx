'use client';
import * as React from 'react';
import { motion, isMotionComponent } from 'motion/react';
import { cn } from '@/lib/utils';

const motionComponentCache = new WeakMap();
const stringMotionCache = new Map();

function getMotionComponent(type) {
  if (typeof type === 'object' && type !== null && isMotionComponent(type)) {
    return type;
  }
  if (typeof type === 'string') {
    let cached = stringMotionCache.get(type);
    if (!cached) {
      cached = motion.create(type);
      stringMotionCache.set(type, cached);
    }
    return cached;
  }
  if (typeof type === 'function' || (typeof type === 'object' && type !== null)) {
    let cached = motionComponentCache.get(type);
    if (!cached) {
      cached = motion.create(type);
      motionComponentCache.set(type, cached);
    }
    return cached;
  }
  return type;
}

function mergeRefs(...refs) {
  return (node) => {
    refs.forEach((ref) => {
      if (!ref) return;
      if (typeof ref === 'function') {
        ref(node);
      } else {
        (ref).current = node;
      }
    });
  };
}

function mergeProps(childProps, slotProps) {
  const merged = { ...childProps, ...slotProps };

  if (childProps.className || slotProps.className) {
    merged.className = cn(childProps.className, slotProps.className);
  }

  if (childProps.style || slotProps.style) {
    merged.style = {
      ...(childProps.style),
      ...(slotProps.style),
    };
  }

  return merged;
}

function Slot(
  {
    children,
    ref,
    ...props
  }
) {
  if (!React.isValidElement(children)) return null;

  // Cached at module level via getMotionComponent so the component identity is stable across renders
  const Base = getMotionComponent(children.type);
  const { ref: childRef, ...childProps } = children.props;

  const mergedProps = mergeProps(childProps, props);

  // eslint-disable-next-line react-hooks/static-components
  return (<Base {...mergedProps} ref={mergeRefs(childRef, ref)} />);
}

export { Slot };
