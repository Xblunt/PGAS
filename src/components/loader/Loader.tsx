import React from 'react';
import {
  LoaderWrapper,
  LoaderCircle,
  ContentLoaderWrapper,
  ContentLoaderCircle
} from './Loader.styles';

interface LoaderProps {
  inContetnt?: boolean;
  /** Проигрывать fade-out (узел ещё в DOM, но уже уходит). */
  exiting?: boolean;
}

const Loader: React.FC<LoaderProps> = ({ inContetnt, exiting }) => {
  if (inContetnt) {
    return (
      <ContentLoaderWrapper>
        <ContentLoaderCircle />
      </ContentLoaderWrapper>
    );
  }

  return (
    <LoaderWrapper data-exiting={exiting ? "true" : undefined}>
      <LoaderCircle />
    </LoaderWrapper>
  );
};

export default Loader;