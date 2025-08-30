import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef, type ReactNode } from 'react';

interface VirtualizedListProps<T> {
  items: T[];
  itemHeight: number;
  renderItem: (item: T, index: number) => ReactNode;
  containerClassName?: string;
  containerStyle?: React.CSSProperties;
  itemClassName?: string;
  overscan?: number;
}

export function VirtualizedList<T>({
  items,
  itemHeight,
  renderItem,
  containerClassName = '',
  containerStyle = {},
  itemClassName = '',
  overscan = 5,
}: VirtualizedListProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => itemHeight,
    overscan,
  });

  return (
    <div
      ref={parentRef}
      className={`overflow-auto ${containerClassName}`}
      style={{ height: itemHeight * 10, ...containerStyle }} // Show 10 items at a time
      role="list"
      aria-label="Virtualized list"
    >
      <div
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => (
          <div
            key={virtualRow.index}
            className={`absolute top-0 left-0 w-full ${itemClassName}`}
            style={{
              height: `${itemHeight}px`,
              transform: `translateY(${virtualRow.start}px)`,
            }}
            role="listitem"
            aria-posinset={virtualRow.index + 1}
            aria-setsize={items.length}
          >
            {renderItem(items[virtualRow.index], virtualRow.index)}
          </div>
        ))}
      </div>
    </div>
  );
}
