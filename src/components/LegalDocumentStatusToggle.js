import React, { useState } from 'react';
import { Power } from 'lucide-react';
import ActionIconButton from './ActionIconButton';
import api from '../services/api';

export default function LegalDocumentStatusToggle({ doc, onStatusChange }) {
  const [loading, setLoading] = useState(false);
  const nextStatus = !doc.isActive;
  const buttonLabel = doc.isActive ? 'Deactivate document' : 'Activate document';

  const handleToggle = async () => {
    setLoading(true);
    try {
      const response = await api.patch(`/legal-documents/${doc.id}/status`, {
        isActive: nextStatus,
      });
      onStatusChange(response.data);
    } catch (err) {
      window.alert(err.response?.data?.message || err.message || 'Failed to update document status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ActionIconButton
      icon={Power}
      className={doc.isActive ? 'action-icon-button-danger' : 'action-icon-button-primary'}
      label={buttonLabel}
      onClick={handleToggle}
      disabled={loading}
    />
  );
}
