"use client";

import React from "react";
import { observer } from "mobx-react-lite";
import Toolbar from "@/components/toolbar";
import { useStores } from "@/hooks/useStores";
import { PointsDecayCard, UsedPointsCard, WinnersCountCard } from "./components";
import { CardsArea } from "./page.styles";

const AdminConstantsPage: React.FC = () => {
  const { authStore } = useStores();

  // Страница управления системными константами — только для администратора.
  if (!authStore.isAdmin) return null;

  return (
    <div className="page">
      <Toolbar title="Константы" />

      <CardsArea>
        <PointsDecayCard />
        <UsedPointsCard />
        <WinnersCountCard />
      </CardsArea>
    </div>
  );
};

export default observer(AdminConstantsPage);
