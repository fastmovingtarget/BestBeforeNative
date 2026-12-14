//2026-12-14 : Handling for hardware back presses
//2026-08-11 : Removed import
//2026-08-11 : Use plan id rather than plan object
//2026-07-01 : Making top page component size consistent

//2026-06-30 : Using back icon, improving button consistency

//2026-06-12 : Shifted FadeComponent wrapper

//2026-06-01 : Using FadeComponent and RowContainer

//2025-11-21 : Moving common UI elements into their own folder

//2025-11-19 : Renamed RecipePlan/nner to just Planner, Recipe_Plan to just Plan

//2025-11-17 : Added Docs, corrected styles and naming

//2025-10-31 : Implementation for the switcher between recipes list and recipe breakdown

//2025-10-28 : Simple initial implementation

import React, { useState } from "react";
import PlannerActiveDayRecipes from "./PlannerActiveDayRecipes/PlannerActiveDayRecipes";
import PlannerIngredients from "./PlannerIngredients/PlannerIngredients";
import { FadeComponent, LabelText, PressableComponent, RowContainer } from '@/ui/BestBeforeUI';
import { BackIcon } from "@/ui/ReactIcon";
import { useBackHandler } from '@react-native-community/hooks';

/**
 * React Component for displaying the active day view of the Recipe Planner
 * Switches between displaying the list of recipes for the selected day and the ingredients for the selected plan
 * 
 * @param selectedDate The date selected in the calendar view
 * @states selectedPlanID/setSelectedPlanID The plan selected from the list of recipes for the day
 * @returns React Component
 */ 

export default function PlannerActiveDay({selectedDate, setSelectedDate}: {selectedDate: Date | null, setSelectedDate: (date: Date | null) => void}) {
    const [selectedPlanID, setSelectedPlanID] = useState<number | null>(null);
    useBackHandler(() => {
        if (selectedPlanID === null) {
            setSelectedDate(null);
            return true;
        }
        if(selectedPlanID !== null) {
            setSelectedPlanID(null);
            return true;
        }
        return false;
    });
        
    return (
        <>
            <FadeComponent style={{padding: 0, margin: 0}}>
                <RowContainer style={{alignItems: "center", padding: 0, margin: 0, justifyContent: "space-between"}}>
                    <PressableComponent onPress={() => setSelectedDate(null)} style={{ width: "20%", flexGrow: 0, marginVertical: 8}}>
                        <BackIcon />
                    </PressableComponent>
                    <LabelText style={{fontSize: 18, fontWeight: "bold", textAlign: "center"}}>{selectedDate ? selectedDate.toDateString() : "No Date Selected"}</LabelText>
                    <RowContainer style={{ width: "20%", flexGrow: 0}}></RowContainer>
                </RowContainer>
            </FadeComponent>
            {selectedPlanID !== null ? 
            (<PlannerIngredients recipePlanID={selectedPlanID} />) : 
            (<PlannerActiveDayRecipes date={selectedDate ? selectedDate : new Date()} setSelectedPlanID={setSelectedPlanID} />)}
        </>
    );
}