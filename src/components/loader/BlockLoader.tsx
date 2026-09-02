import React from "react";
import styled from "styled-components";
import Loader from "./Loader";

const Panel = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  animation: fadeIn 0.2s ease both;
`;

interface BlockLoaderProps {
  minHeight?: number;
}

const BlockLoader: React.FC<BlockLoaderProps> = ({ minHeight }) => (
  <Panel style={minHeight ? { minHeight } : undefined}>
    <Loader inContetnt />
  </Panel>
);

export default BlockLoader;
