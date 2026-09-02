import styled from "styled-components";

interface BlockContainerProps {
    $clickable?: boolean;
}

export const BlockWrapper = styled.div`
    display: flex;
    flex-direction: column;
`;

export const BlockTitle = styled.h2`
    margin: 0 0 10px 0;
    font-family: var(--fontfamily);
    font-size: 17px;
    font-weight: 700;
    color: var(--text);

    @media (max-width: 768px) {
        font-size: 16px;
        margin-bottom: 8px;
    }
`;

export const BlockContainer = styled.div<BlockContainerProps>`
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-sm);
    padding: 14px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    transition: box-shadow 0.15s ease, border-color 0.15s ease, transform 0.05s ease;
    min-height: 68px;
    box-sizing: border-box;

    ${props => props.$clickable && `
        cursor: pointer;

        &:hover {
            box-shadow: var(--shadow-md);
            border-color: var(--border-strong);
        }

        &:active {
            transform: translateY(0.5px);
        }
    `}

    @media (max-width: 768px) {
        padding: 12px 14px;
        gap: 12px;
        min-height: 60px;
    }
`;

export const BlockContent = styled.div`
    flex: 1;
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;

    @media (max-width: 768px) {
        gap: 12px;
    }
`;

export const NumberBox = styled.div`
    width: 42px;
    height: 42px;
    border-radius: var(--radius-sm);
    background: var(--rank-soft);
    color: var(--rank-strong);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--fontfamily);
    font-size: 17px;
    font-weight: 700;
    flex-shrink: 0;

    @media (max-width: 768px) {
        width: 36px;
        height: 36px;
        font-size: 15px;
    }
`;

export const InfoText = styled.div`
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
`;

export const InfoPrimary = styled.div`
    font-family: var(--fontfamily);
    font-size: 15px;
    font-weight: 600;
    color: var(--text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.3;

    @media (max-width: 768px) {
        font-size: 14px;
    }
`;

export const InfoSecondary = styled.div`
    font-family: var(--fontfamily);
    font-size: 13px;
    font-weight: 500;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.3;

    @media (max-width: 768px) {
        font-size: 12px;
    }
`;

export const TagsContainer = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 2px;
`;

export const TagChip = styled.div`
    border-radius: var(--radius-pill);
    height: 24px;
    padding: 0 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-family: var(--fontfamily);
    font-size: 12px;
    font-weight: 600;
    color: var(--text-secondary);
    white-space: nowrap;
    flex-shrink: 0;
    background: var(--surface-active);

    @media (max-width: 768px) {
        height: 22px;
        font-size: 11px;
        padding: 0 8px;
    }
`;

export const BlockActions = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;

    @media (max-width: 768px) {
        gap: 6px;
        flex-direction: column;

        button {
            width: 100%;
            min-width: 96px;
        }
    }
`;
