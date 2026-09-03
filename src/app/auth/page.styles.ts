import { DefaultButton } from '@/components/buttons';
import styled, { keyframes } from 'styled-components';

const cardIn = keyframes`
  from { opacity: 0; transform: translateY(14px) scale(0.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

const swapIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
`;

interface AuthContainerProps {
  $isSignUp?: boolean;
}

export const AuthContainer = styled.div<AuthContainerProps>`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 48px 20px;
  background:
    radial-gradient(1100px 520px at 50% -10%, rgba(138, 114, 72, 0.12), transparent 70%),
    var(--bg);

  @media (max-width: 768px) {
    align-items: flex-start;
    padding: 72px 16px 40px;
  }
`;

export const AuthCard = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: 40px 36px 32px;
  width: 100%;
  max-width: 440px;
  position: relative;
  animation: ${cardIn} 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;

  @media (max-width: 768px) {
    padding: 32px 20px 24px;
  }
`;

export const FormSwap = styled.div`
  animation: ${swapIn} 0.24s ease both;
`;

export const IconContainer = styled.div`
  width: 64px;
  height: 64px;
  border-radius: var(--radius-md);
  background: var(--surface);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 18px;
`;

export const AuthIcon = styled.img`
  width: 40px;
  height: 40px;
  object-fit: contain;
`;

export const SystemTitle = styled.h2`
  font-family: var(--fontfamily);
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text);
  text-align: center;
  margin: 0;

  @media (max-width: 768px) {
    font-size: 19px;
  }
`;

export const SystemSubtitle = styled.p`
  font-family: var(--fontfamily);
  font-size: 14px;
  color: var(--text-secondary);
  text-align: center;
  margin: 6px 0 0;
`;

export const Title = styled.h1`
  font-family: var(--fontfamily);
  font-size: 22px;
  font-weight: 700;
  color: var(--text);
  text-align: center;
  margin-bottom: 24px;
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 28px;
`;

export const SubmitButton = styled(DefaultButton)`
  margin-top: 6px;
  height: 44px;
  font-size: 16px;
`;

export const SwitchFormText = styled.p`
  font-family: var(--fontfamily);
  font-size: 14px;
  color: var(--text-secondary);
  text-align: center;
  margin-top: 18px;
`;

/** Поле кода подтверждения + кнопка запроса кода — используется в SignUpForm
 * (регистрация) рядом с Email. */
export const CodeRow = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 10px;
`;

export const CodeField = styled.div`
  flex: 1;
  min-width: 0;
`;

/** Строка с "Забыли пароль?" под полем пароля на форме входа. */
export const ForgotPasswordRow = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: -8px;
`;

export const SwitchLink = styled.span`
  color: var(--accent);
  font-weight: 600;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;
