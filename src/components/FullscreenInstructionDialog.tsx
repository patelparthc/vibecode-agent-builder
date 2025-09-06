import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogActions, Button, MultilineInput, FormField, FormFieldLabel, SplitLayout } from '@salt-ds/core';
import { CloseIcon } from '@salt-ds/icons';

interface FullscreenInstructionDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (value: string) => void;
  title: string;
  description: string;
  agentName: string;
  agentType: string;
  currentValue: string;
  fieldLabel: string;
}

const FullscreenInstructionDialog: React.FC<FullscreenInstructionDialogProps> = ({
  open,
  onClose,
  onSave,
  title,
  description,
  agentName,
  agentType,
  currentValue,
  fieldLabel
}) => {
  const [value, setValue] = useState('');

  // Sync with current value when dialog opens
  useEffect(() => {
    console.log('FullscreenInstructionDialog props:', { open, title, description, agentName, agentType, currentValue, fieldLabel });
    if (open) {
      setValue(currentValue || '');
    }
  }, [open, currentValue, title, description, agentName, agentType, fieldLabel]);

  const handleSave = () => {
    onSave(value);
    onClose();
  };

  const handleCancel = () => {
    setValue(currentValue || '');
    onClose();
  };

  const dialogAnimationStyles = `
    @keyframes fadeInOverlay {
      0% { 
        opacity: 0; 
      }
      100% { 
        opacity: 1; 
      }
    }

    @keyframes slideInScale {
      0% { 
        opacity: 0; 
        transform: scale(0.95) translateY(20px); 
      }
      100% { 
        opacity: 1; 
        transform: scale(1) translateY(0); 
      }
    }

    @keyframes expandIn {
      0% {
        opacity: 0;
        transform: scale(0.8);
      }
      50% {
        opacity: 0.5;
        transform: scale(1.02);
      }
      100% {
        opacity: 1;
        transform: scale(1);
      }
    }

    .fullscreen-dialog-overlay {
      animation: fadeInOverlay 0.3s ease-out forwards;
    }

    .fullscreen-dialog-content {
      animation: expandIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    }

    .fullscreen-dialog-textarea {
      transition: all 0.2s ease;
    }

    .fullscreen-dialog-textarea:focus {
      transform: scale(1.005);
      box-shadow: 0 0 0 2px var(--salt-focused-outlineColor);
    }
  `;

  if (!open) return null;

  return (
    <>
      <style>{dialogAnimationStyles}</style>
      <Dialog 
        open={open} 
        onOpenChange={(open) => !open && handleCancel()}
        size="large"
        aria-labelledby="instruction-dialog"
      >
        <SplitLayout
          align="center"
          startItem={
            <DialogHeader
              header={agentName}
              preheader={`Edit ${fieldLabel}`}
            />
          }
          endItem={
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--salt-spacing-200)',
              padding: 'var(--salt-spacing-200)'
            }}>
              <span style={{
                backgroundColor: 'var(--salt-status-info-background)',
                color: 'var(--salt-status-info-foreground)',
                padding: '4px 12px',
                borderRadius: 'var(--salt-container-borderRadius)',
                fontSize: 'var(--salt-text-fontSize-small)',
                fontWeight: 'var(--salt-text-fontWeight-strong)',
                textTransform: 'uppercase'
              }}>
                {agentType}
              </span>
              <Button 
                appearance="transparent"
                onClick={handleCancel}
                style={{
                  minWidth: 'auto',
                  padding: 'var(--salt-spacing-100)'
                }}
              >
                <CloseIcon />
              </Button>
            </div>
          }
        />

        <DialogContent
          className="fullscreen-dialog-content"
          style={{
            height: "600px",
            border: "var(--salt-borderStyle-solid) var(--salt-separable-tertiary-borderColor) var(--salt-size-border-100)",
            padding: "var(--salt-spacing-300)",
            animation: open ? 'expandIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' : undefined
          }}
        >
          <FormField style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <FormFieldLabel style={{
              fontSize: 'var(--salt-text-fontSize)',
              fontWeight: 'var(--salt-text-fontWeight-strong)',
              marginBottom: 'var(--salt-spacing-200)',
              color: 'var(--salt-content-primary-foreground)'
            }}>
              {fieldLabel}
            </FormFieldLabel>
            <div style={{
              fontSize: 'var(--salt-text-fontSize-small)',
              color: 'var(--salt-content-secondary-foreground)',
              marginBottom: 'var(--salt-spacing-300)',
              lineHeight: '1.4'
            }}>
              {description}
            </div>
            <MultilineInput
              className="fullscreen-dialog-textarea"
              variant="secondary"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder={`Enter detailed ${fieldLabel.toLowerCase()} here...`}
              rows={15}
              style={{
                flex: 1,
                minHeight: '400px',
                fontSize: 'var(--salt-text-fontSize)',
                lineHeight: '1.6'
              }}
              textAreaProps={{
                autoFocus: true,
                style: {
                  resize: 'none',
                  fontFamily: 'var(--salt-text-fontFamily)'
                }
              }}
            />
            <div style={{
              marginTop: 'var(--salt-spacing-200)',
              fontSize: 'var(--salt-text-fontSize-small)',
              color: 'var(--salt-content-secondary-foreground)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>Provide comprehensive details and context for this field</span>
              <span style={{
                fontWeight: 'var(--salt-text-fontWeight-medium)',
                color: value.length > 0 ? 'var(--salt-content-primary-foreground)' : 'var(--salt-content-tertiary-foreground)'
              }}>
                {value.length} characters
              </span>
            </div>
          </FormField>
        </DialogContent>

        <DialogActions>
          <Button
            appearance="bordered"
            onClick={handleCancel}
            style={{ marginRight: "auto" }}
          >
            Cancel
          </Button>
          <Button 
            sentiment="accented" 
            onClick={handleSave}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default FullscreenInstructionDialog;