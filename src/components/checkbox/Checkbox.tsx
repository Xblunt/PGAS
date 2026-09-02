"use client";

import React from 'react';
import {
  CheckboxContainer,
  CheckboxInput,
  Checkmark,
  CheckboxLabel
} from './Checkbox.styles';

export interface CheckboxProps {
  label?: string;
  checked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
}

const Checkbox: React.FC<CheckboxProps> = ({
  label,
  checked = false,
  disabled = false,
  onChange,
  className
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onChange) {
      onChange(e.target.checked);
    }
  };

  return (
    <CheckboxContainer className={className} $disabled={disabled}>
      <CheckboxInput
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        disabled={disabled}
      />
      <Checkmark $checked={checked} $disabled={disabled} />
      {label && (
        <CheckboxLabel $disabled={disabled}>
          {label}
        </CheckboxLabel>
      )}
    </CheckboxContainer>
  );
};

export default Checkbox;