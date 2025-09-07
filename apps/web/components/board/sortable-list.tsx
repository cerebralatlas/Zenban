'use client';

import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GripVertical, Plus } from 'lucide-react';
import { List, Card as BoardCard } from '@zenban/shared-types';
import { ListHeader } from './list-header';
import { SortableCard } from './sortable-card';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

interface SortableListProps {
  list: List;
  canEdit: boolean;
  onUpdate: () => void;
  onCreateCard: () => void;
  isDragOverlay?: boolean;
  boardId?: string;
}

export function SortableList({ 
  list, 
  canEdit, 
  onUpdate, 
  onCreateCard,
  isDragOverlay = false,
  boardId = ''
}: SortableListProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: list.id,
    data: {
      type: 'list',
      list,
    },
    disabled: !canEdit, // 根据权限禁用列表拖拽
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  const cards = list.cards || [];

  if (isDragOverlay) {
    return (
      <div className="flex-shrink-0 w-80">
        <Card className="h-fit opacity-50">
          <ListHeader list={list} canEdit={canEdit} onUpdate={onUpdate} />
          <CardContent className="space-y-3 pt-0">
            {cards.slice(0, 3).map((card) => (
              <SortableCard 
                key={card.id} 
                card={card} 
                canEdit={canEdit} 
                boardId={boardId}
                onUpdate={onUpdate}
                isDragOverlay 
              />
            ))}
            {cards.length > 3 && (
              <div className="text-xs text-muted-foreground text-center py-2">
                还有 {cards.length - 3} 张卡片...
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div 
      ref={setNodeRef} 
      style={style}
      className={`flex-shrink-0 w-80 ${isDragging ? 'opacity-50' : ''}`}
    >
      <Card className="h-fit">
        {/* 拖拽手柄 */}
        {canEdit && (
          <div 
            {...attributes}
            {...listeners}
            className="flex items-center justify-center py-1 cursor-grab active:cursor-grabbing hover:bg-muted/50 transition-colors"
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
        )}
        
        <ListHeader list={list} canEdit={canEdit} onUpdate={onUpdate} />
        
        <CardContent className="space-y-3 pt-0">
          {/* 卡片列表 */}
          <SortableContext items={cards.map(card => card.id)} strategy={verticalListSortingStrategy}>
            {cards.map((card) => (
              <SortableCard 
                key={card.id} 
                card={card} 
                canEdit={canEdit} 
                boardId={boardId}
                onUpdate={onUpdate}
              />
            ))}
          </SortableContext>

          {/* 添加卡片按钮 */}
          {canEdit && (
            <Button 
              variant="ghost" 
              className="w-full justify-start text-muted-foreground hover:text-foreground"
              onClick={onCreateCard}
            >
              <Plus className="h-4 w-4 mr-2" />
              添加卡片
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
