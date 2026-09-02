import styled from "styled-components";

export const ToastContainer = styled.div`
  position: fixed;
  bottom: 20px;
  left: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column-reverse;
  gap: 10px;

  @media (max-width: 768px) {
    bottom: 12px;
    left: 12px;
    right: 12px;
  }
`;
