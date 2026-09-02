"use client";

import React from "react";
import { DefaultButton, IconButton } from "@/components/buttons";
import {
    BlockContainer,
    BlockContent,
    NumberBox,
    InfoText,
    InfoPrimary,
    InfoSecondary,
    BlockActions,
    BlockTitle,
    BlockWrapper,
    TagsContainer,
    TagChip
} from "./DefaultBlock.styles";
import { ButtonAction, ButtonSize, ButtonVariant } from "@/models/types";

export interface DefaultBlockProps {
    number: number;
    primaryText: string;
    secondaryText?: string;
    title?: string;
    actions?: ButtonAction[];
    onClick?: () => void;
    tags?: string[];
}

const DefaultBlock: React.FC<DefaultBlockProps> = (props) => {
    const handleClick = (e: React.MouseEvent) => {
        if (!props.onClick) return;
        e.stopPropagation();
        props.onClick();
    };

    return (
        <BlockWrapper>
            {props.title && <BlockTitle>{props.title}</BlockTitle>}
            <BlockContainer $clickable={!!props.onClick} onClick={handleClick}>
                <BlockContent>
                    <NumberBox>{props.number}</NumberBox>
                    
                    <InfoText>
                        <InfoPrimary>{props.primaryText}</InfoPrimary>
                        {props.secondaryText && <InfoSecondary>{props.secondaryText}</InfoSecondary>}
                        
                        {props.tags && props.tags.length > 0 && (
                            <TagsContainer>
                                {props.tags.slice(0, 3).map((tag, index) => (
                                    <TagChip key={`tag-${index}`}>{tag}</TagChip>
                                ))}
                                {props.tags.length > 3 && (
                                    <TagChip>+{props.tags.length - 3}</TagChip>
                                )}
                            </TagsContainer>
                        )}
                    </InfoText>
                </BlockContent>
                
                {props.actions && props.actions.length > 0 && (
                    <BlockActions>
                        {props.actions.map((action, index) => {
                            if (action.icon) {
                                return (
                                    <IconButton
                                        key={index}
                                        icon={action.icon}
                                        size={40}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            action.onClick && action.onClick();
                                        }}
                                    />
                                );
                            }

                            return (
                                <DefaultButton
                                    key={index}
                                    variant={action.variant || ButtonVariant.OUTLINE}
                                    size={action.size || ButtonSize.MEDIUM}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        action.onClick && action.onClick();
                                    }}
                                >
                                    {action.text}
                                </DefaultButton>
                            );
                        })}
                    </BlockActions>
                )}
            </BlockContainer>
        </BlockWrapper>
    );
};

export default DefaultBlock;