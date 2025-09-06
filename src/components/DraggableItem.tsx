import React from 'react';
import { Card } from '@salt-ds/core';
import { ComponentItem } from '../types/flow';

interface DraggableItemProps {
  item: ComponentItem;
  onDragStart: (event: React.DragEvent) => void;
}

const DraggableItem: React.FC<DraggableItemProps> = ({ item, onDragStart }) => {
  const getCategoryColor = () => {
    switch (item.category) {
      case 'agents':
        return '#3b82f6';
      case 'models':
        return '#10b981';
      case 'tools':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  };

  return (
    <Card
      draggable
      onDragStart={(e) => {
        console.log('DraggableItem drag started:', item.name);
        onDragStart(e);
        e.currentTarget.style.cursor = 'grabbing';
        e.currentTarget.style.opacity = '0.5';
      }}
      onDragEnd={(e) => {
        e.currentTarget.style.cursor = 'grab';
        e.currentTarget.style.opacity = '1';
      }}
      style={{
        padding: '12px',
        cursor: 'grab',
        border: `1px solid ${getCategoryColor()}20`,
        borderLeft: `4px solid ${getCategoryColor()}`,
        backgroundColor: 'white',
        transition: 'all 0.2s ease',
        userSelect: 'none',
      }}
      className="draggable-item"
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = `0 4px 12px ${getCategoryColor()}20`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
        <span style={{ fontSize: '18px', flexShrink: 0 }}>
          {item.icon || '⚙️'}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h4 style={{ 
            margin: 0, 
            fontSize: '13px', 
            fontWeight: '600',
            color: '#1f2937',
            lineHeight: '1.2'
          }}>
            {item.name}
          </h4>
          <p style={{ 
            margin: '4px 0 0 0', 
            fontSize: '11px', 
            color: '#6b7280',
            lineHeight: '1.3',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}>
            {item.description}
          </p>
          
          {item.defaultConfig && Object.keys(item.defaultConfig).length > 0 && (
            <div style={{ 
              marginTop: '6px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '4px'
            }}>
              {Object.keys(item.defaultConfig).slice(0, 2).map((key) => (
                <span 
                  key={key}
                  style={{
                    fontSize: '9px',
                    padding: '1px 4px',
                    backgroundColor: `${getCategoryColor()}10`,
                    color: getCategoryColor(),
                    borderRadius: '2px',
                    fontWeight: '500'
                  }}
                >
                  {key}
                </span>
              ))}
              {Object.keys(item.defaultConfig).length > 2 && (
                <span style={{
                  fontSize: '9px',
                  color: '#9ca3af'
                }}>
                  +{Object.keys(item.defaultConfig).length - 2} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default React.memo(DraggableItem);