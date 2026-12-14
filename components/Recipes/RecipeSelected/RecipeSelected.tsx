//2026-12-14 : Handling for hardware back presses
//2026-07-21 : Adding aria labels for the buttons and icons
//2026-07-21 : Visualise rating with stars
//2026-07-21 : Recipe_Difficulty changed to Recipe_Rating
//2026-07-20 : Adding aria-label for iconised buttons
//2026-07-16 : Added function descriptions
//2026-07-01 : Top page component sizing consistency

//2026-06-29 : Added Back/Edit/Delete icons

//2026-06-11 : Removed a console log

//2026-06-01 : FadeComponent handling, moved context bar

//2025-11-21 : Moving common UI elements into their own folder

//2025-11-19 : Ingredient_Name and Ingredient_Quantity now have Recipe_ prefix

//2025-10-20 : Removed unnecessary imports

import React from "react";
import Recipe from "@/Types/Recipe";
import { ScrollableContainer, LabelText, FadeComponent, RowContainer, ButtonView } from "@/ui/BestBeforeUI";
import { useBackHandler } from '@react-native-community/hooks';
import { MountState } from "@/ui/Types/MountState";
import { BackIcon, DeleteIcon, EditRecipeIcon, StarFilledIcon, StarOutlineIcon } from "@/ui/ReactIcon";

/**
 * RecipeSelected component
 * @param recipe - The recipe to display
 * @param setSelectedRecipe - Callback function to set the selected recipe in the parent component
 * @param setIsEditing - Callback function to set the editing state in the parent component
 * @param deleteRecipe - Callback function to delete the recipe in the parent component
 * @returns A component that displays the selected recipe with options to go back, edit, or delete
 */
export default function RecipeSelected({recipe, setSelectedRecipe, setIsEditing, deleteRecipe}: { recipe: Recipe, setSelectedRecipe: (recipe: Recipe | null) => void, setIsEditing: (editing: boolean) => void, deleteRecipe: (id: number) => void }) {

    const [mountState, setMountState] = React.useState<MountState>(MountState.Mount);

    /**
     * state to track the method of ending the selection (Back, Edit, Delete, or none)
     * This state is used to determine what action to take when the component unmounts
     */
    const [endSelectMethod, setEndSelectMethod] = React.useState<"Back" | "Delete" | "Edit" | "none">("none");

    /**
     * Handles the end of the selection process based on the selected method (Back, Edit, Delete).
     * If "Back" is selected, it clears the selected recipe.
     * If "Edit" is selected, it sets the editing state to true.
     * If "Delete" is selected, it deletes the recipe and clears the selected recipe.
     */
    const endSelectFunction = () => {
        if(endSelectMethod === "Back") {
            setSelectedRecipe(null);
        }
        else if(endSelectMethod === "Edit") {
            setIsEditing(true);
        }
        else if(endSelectMethod === "Delete") {
            if(recipe.Recipe_ID) {
                deleteRecipe(recipe.Recipe_ID);
            }
            setSelectedRecipe(null);
        }
    }

    useBackHandler(() => {
        if (mountState === MountState.Mount) {
            setEndSelectMethod("Back");
            setMountState(MountState.Unmount);
            return true;
        }
        return false;
    });


    return (
        <FadeComponent 
            style={{backgroundColor:"transparent", flex:1, margin:0, padding:0, justifyContent:"space-between"}}
            aria-label="recipe-selected-component"
            mountState={mountState}
            onUnmountAnimationEnd={() => endSelectFunction()}
            >
            <FadeComponent style={{flexGrow:0, marginTop:0}}>
                <RowContainer style={{justifyContent:"space-between", alignItems:"center", width:"100%"}}>
                    <ButtonView style={{flexGrow:1, margin:5, marginVertical: 8}} onPress={() => {setEndSelectMethod("Back"); setMountState(MountState.Unmount)}} aria-label="back-button">
                        <BackIcon />
                    </ButtonView>
                    <ButtonView style={{flexGrow:1, margin:5, marginVertical: 8}} onPress={() => {setEndSelectMethod("Edit"); setMountState(MountState.Unmount)}} aria-label="edit-button">
                        <EditRecipeIcon />
                    </ButtonView>
                    <ButtonView style={{flexGrow:1, margin:5, marginVertical: 8}} onPress={() => {setEndSelectMethod("Delete"); setMountState(MountState.Unmount)}} aria-label="delete-button">
                        <DeleteIcon />
                    </ButtonView>
                </RowContainer>
            </FadeComponent>
            <FadeComponent style={{flex:1, width:"100%", marginHorizontal:0, paddingHorizontal:0, marginBottom:0}}>
                <ScrollableContainer style={{ width:"100%"}}>
                    <LabelText >{recipe.Recipe_Name}</LabelText>
                    <LabelText >Time: {recipe.Recipe_Time} min</LabelText>
                    <RowContainer style={{ width: "48.5%", justifyContent: "center", alignItems: "center"}}>
                        {
                            recipe.Recipe_Rating && recipe.Recipe_Rating >= 1 ? 
                            <StarFilledIcon size={24} color="black" aria-label="recipe-rating-filled-1"/> : 
                            <StarOutlineIcon size={24} color="black" aria-label="recipe-rating-empty-1"/>
                        }
                        {
                            recipe.Recipe_Rating && recipe.Recipe_Rating >= 2 ? 
                            <StarFilledIcon size={24} color="black" aria-label="recipe-rating-filled-2"/> : 
                            <StarOutlineIcon size={24} color="black" aria-label="recipe-rating-empty-2"/>
                        }
                        {
                            recipe.Recipe_Rating && recipe.Recipe_Rating >= 3 ? 
                            <StarFilledIcon size={24} color="black" aria-label="recipe-rating-filled-3"/> : 
                            <StarOutlineIcon size={24} color="black" aria-label="recipe-rating-empty-3"/>
                        }
                        {
                            recipe.Recipe_Rating && recipe.Recipe_Rating >= 4 ? 
                            <StarFilledIcon size={24} color="black" aria-label="recipe-rating-filled-4"/> : 
                            <StarOutlineIcon size={24} color="black" aria-label="recipe-rating-empty-4"/>
                        }
                        {
                            recipe.Recipe_Rating && recipe.Recipe_Rating === 5 ? 
                            <StarFilledIcon size={24} color="black" aria-label="recipe-rating-filled-5"/> : 
                            <StarOutlineIcon size={24} color="black" aria-label="recipe-rating-empty-5"/>
                        }
                    </RowContainer>
                    <LabelText >Ingredients:</LabelText>
                    {recipe.Recipe_Ingredients?.map((ingredient) => (
                        <LabelText key={ingredient.Recipe_Ingredient_ID}>
                            {ingredient.Recipe_Ingredient_Name}: {ingredient.Recipe_Ingredient_Quantity}
                        </LabelText>
                    ))}
                    <LabelText >Instructions:</LabelText>
                    <LabelText >{recipe.Recipe_Instructions}</LabelText>
                </ScrollableContainer>
            </FadeComponent>
        </FadeComponent>
    );
}