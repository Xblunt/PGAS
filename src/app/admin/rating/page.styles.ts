import styled from "styled-components";

export const ListArea = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;

  & > * {
    animation: riseIn 0.36s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  & > *:nth-child(1) { animation-delay: 0.02s; }
  & > *:nth-child(2) { animation-delay: 0.05s; }
  & > *:nth-child(3) { animation-delay: 0.08s; }
  & > *:nth-child(4) { animation-delay: 0.11s; }
  & > *:nth-child(5) { animation-delay: 0.14s; }
  & > *:nth-child(6) { animation-delay: 0.17s; }
  & > *:nth-child(n + 7) { animation-delay: 0.2s; }
`;

