"use client";

import React from "react";
import { EmptyWrap, EmptyIcon, EmptyTitle, EmptyText } from "./EmptyState.styles";

export interface EmptyStateProps {
  title: string;
  text?: string;
  icon?: string;
}

const defaultIcon = `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M3 7l9-4 9 4-9 4-9-4Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M3 12l9 4 9-4M3 17l9 4 9-4" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
</svg>
`;

const EmptyState: React.FC<EmptyStateProps> = ({ title, text, icon }) => {
  return (
    <EmptyWrap>
      <EmptyIcon dangerouslySetInnerHTML={{ __html: icon || defaultIcon }} />
      <EmptyTitle>{title}</EmptyTitle>
      {text && <EmptyText>{text}</EmptyText>}
    </EmptyWrap>
  );
};

export default EmptyState;
