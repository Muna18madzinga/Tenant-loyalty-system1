import React, { useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import { AddPropertyModal } from './AddPropertyModal';

interface AddPropertyButtonProps {
  onPropertyAdded: () => void;
}

export const AddPropertyButton: React.FC<AddPropertyButtonProps> = ({
  onPropertyAdded
}) => {
  const [showModal, setShowModal] = useState(false);

  const handlePropertyAdded = () => {
    setShowModal(false);
    onPropertyAdded();
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 shadow-lg flex items-center gap-2 font-medium transition-colors"
      >
        <PlusIcon className="h-5 w-5" />
        Add Property
      </button>

      {showModal && (
        <AddPropertyModal
          onClose={() => setShowModal(false)}
          onPropertyAdded={handlePropertyAdded}
        />
      )}
    </>
  );
};