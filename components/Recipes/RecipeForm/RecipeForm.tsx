//2026-12-14 : Handling for hardware back presses
//2026-10-23 : Adding more validation
//2026-07-21 : Adding aria labels for the buttons and icons
//2026-07-21 : Switch to Recipe_Rating, Using stars instead of numeric input
//2026-07-21 : Recipe_Difficulty changed to Recipe_Rating
//2026-07-20 : Adding aria-label for iconised buttons
//2026-07-16 : Added function descriptions
//2026-07-01 : Icons for Cancel, Submit and Remove Ingredient
//2026-06-18 : Removed unused import
//2026-06-18 : Allow use of blank number input, validation for ingredients
//2026-06-17 : Added validation, tinkered with style
//2026-06-10 : console.log removed
//2026-06-01 : Using FadeComponent and RowContainer
//2025-11-21 : Moving common UI elements into their own folder
//2025-11-19 : Ingredient_Name and Ingredient_Quantity now have Recipe_ prefix
//2025-10-20 : Switched to using Recipes Data Context
//2026-05-21 : Switching Cancel and Submit buttons for consistency

import React from 'react';
import Recipe from '@/Types/Recipe';
import { useRecipes } from "@/Contexts/Recipes/RecipesDataProvider"
import Recipe_Ingredient from '@/Types/Recipe_Ingredient';
import {RowContainer, ButtonView, LabelText, FormTextInput, ScrollableContainer, FadeComponent, PressableComponent} from '@/ui/BestBeforeUI';
import { MountState } from '@/ui/Types/MountState';
import { CancelIcon, DeleteIcon, StarFilledIcon, StarOutlineIcon, SubmitRecipeIcon } from '@/ui/ReactIcon';
import { useBackHandler } from '@react-native-community/hooks';

const emptyRecipe = {
    Recipe_Name: "",
    Recipe_Rating: undefined,
    Recipe_Time: undefined,
    Recipe_Ingredients: [],
    Recipe_Instructions: "",
}

/**
 * RecipeForm component
 * @param inputRecipe - The recipe to edit, or a blank recipe to create a new one
 * @param exitForm - Callback function to call when the form is exited (either by cancel or submit)
 * @returns A form for adding or editing a recipe
 */
export default function RecipeForm({inputRecipe = emptyRecipe, exitForm} : {inputRecipe?: Recipe, exitForm: () => void}) {

    const [currentRecipe, setCurrentRecipe] = React.useState<Recipe>(inputRecipe);
    const [mountState, setMountState] = React.useState<MountState>(MountState.Mount);
    const {addRecipe, updateRecipe} = useRecipes();

    /**
     * Handles the submission of the recipe form. Validates the form fields and either adds a new recipe or updates an existing one.
     * If the form is valid, it calls the appropriate function from the Recipes context and resets the form state.
     * Finally, it sets the mount state to unmount, which will trigger the exitForm callback after the unmount animation ends.
     */
    const onSubmit = () => {
        if(!checkValidation()){
            return;
        }
        
        if(inputRecipe.Recipe_ID) {
            updateRecipe(currentRecipe);
        }
        else {
            addRecipe(currentRecipe);
        }
        setCurrentRecipe(emptyRecipe);
        setMountState(MountState.Unmount);
    }

    /**
     * Handles the cancellation of the recipe form. Resets the current recipe to the input recipe and sets the mount state to unmount.
     * This will trigger the exitForm callback after the unmount animation ends.
     */
    const onCancel = () => {
        setCurrentRecipe(inputRecipe);
        setMountState(MountState.Unmount);
    }
    
    useBackHandler(() => {
        if (mountState === MountState.Mount) {
            onCancel();
            return true;
        }
        return false;
    });

    /**
     * Adds a new blank ingredient to the current recipe's ingredients list. Updates the current recipe state with the new list of ingredients.
     * This allows the user to add multiple ingredients to a recipe.
     * The new ingredient is initialized with empty name and undefined quantity.
     */
    const addNewRecipeIngredient = () => {
        const newIngredients = [
            ...(currentRecipe.Recipe_Ingredients || []),
            {
                Recipe_Ingredient_Name: "",
                Recipe_Ingredient_Quantity: undefined,
            } as Recipe_Ingredient
        ];
        setCurrentRecipe({
            ...currentRecipe,
            Recipe_Ingredients: newIngredients,
        });
    }

    /**
     * Deletes an ingredient from the current recipe's ingredients list at the specified index. Updates the current recipe state with the new list of ingredients.
     * This allows the user to remove ingredients from a recipe.
     * @param index - The index of the ingredient to delete in the current recipe's ingredients list.
     */
    const deleteRecipeIngredient = (index: number) => {
        const newIngredients = [...(currentRecipe.Recipe_Ingredients || [])];
        newIngredients.splice(index, 1);
        setCurrentRecipe({
            ...currentRecipe,
            Recipe_Ingredients: newIngredients,
        });
    }

    const exitFormWrapper = () => {
        exitForm();
    }


    /**
     * Validates the current recipe form fields. Checks the recipe name, time, difficulty, and each ingredient's name and quantity.
     * Returns true if all fields are valid, false otherwise.
     * This function is called before submitting the form to ensure that all required fields are filled out correctly.
     * @returns boolean - true if the form is valid, false otherwise
     */
    const checkValidation = () => {
        if(validateRecipeName(currentRecipe.Recipe_Name) !== true 
            || validateRecipeTime(currentRecipe.Recipe_Time?.toString() || "") !== true 
            || validateRecipeInstructions(currentRecipe.Recipe_Instructions || "") !== true){
            return false;
        }
        if(currentRecipe.Recipe_Ingredients) {
            for(const ingredient of currentRecipe.Recipe_Ingredients) {
                if(validateRecipeIngredientName(ingredient.Recipe_Ingredient_Name) !== true 
                    || validateRecipeIngredientQuantity(ingredient.Recipe_Ingredient_Quantity?.toString() || "") !== true){
                    return false;
                }
            }
        }
        return true;
    }

    const validateRecipeName = (name: string) => {
        if(name.trim() === "") {
            return "Recipe Name cannot be empty";
        }
        if(name.length > 70) {
            return "Recipe Name cannot exceed 70 characters";
        }
        return true;
    }

    const validateRecipeTime = (time: string) => {
        if(time.trim() === "" || time === null) {
            return "Time cannot be empty";
        }
        const timeNumber = Number.parseInt(time, 10);
        if(isNaN(timeNumber)) {
            return "Must be a number";
        }
        if(timeNumber < 0) {
            return "Cannot be negative";
        }
        if(timeNumber > 2147483647) {
            return "Cannot exceed integer limit";
        }
        return true;
    }

    const validateRecipeInstructions = (instructions: string) => {
        if(instructions.trim().length > 4095 ) {
            return "Instructions cannot exceed 4095 characters";
        }
        return true;
    }

    const validateRecipeIngredientName = (name: string) => {
        if(name.trim() === "") {
            return "Name cannot be empty";
        }
        if(name.trim().length > 45) {
            return "Name cannot exceed 45 characters";
        }
        return true;
    }

    const validateRecipeIngredientQuantity = (quantity: string) => {
        if(quantity.trim() === "" || quantity === null) {
            return "Quantity cannot be empty";
        }
        const quantityNumber = Number.parseInt(quantity, 10);
        if(isNaN(quantityNumber)) {
            return "Must be a number";
        }
        if(quantityNumber < 0) {
            return "Cannot be negative";
        }
        if(quantityNumber > 2147483647) {
            return "Cannot exceed integer limit";
        }
        return true;
    }


    return (
        <FadeComponent 
            style={{backgroundColor:"transparent", flex:1, margin:0, padding:0}}
            aria-label="recipe-form-component"
            mountState={mountState}
            onUnmountAnimationEnd={() => {exitFormWrapper();}}
            >
            <FadeComponent style={{flexGrow:0, marginTop:0}}>
                <RowContainer style={{padding:0, columnGap:10}}>
                    <ButtonView style={{flexGrow:1, margin: 5, marginVertical: 8}} onPress={onCancel} aria-label="cancel-button">
                        <CancelIcon />
                    </ButtonView>
                    <ButtonView style={{flexGrow:1, margin: 5, marginVertical: 8}} onPress={onSubmit} aria-label="submit-button">
                        <SubmitRecipeIcon />
                    </ButtonView>
                </RowContainer>
            </FadeComponent>
            <FadeComponent style={{flex:1, width:"100%", marginHorizontal:0}}>
                <ScrollableContainer style={{justifyContent: "flex-start", width: "100%"}}>
                    <RowContainer style={{width: "100%"}}>
                        <FormTextInput
                            placeholder="Recipe Name"
                            aria-label="recipe-name"
                            onChangeText={(text) => {
                                setCurrentRecipe({...currentRecipe, Recipe_Name: text})
                                }
                            }
                            defaultValue={currentRecipe.Recipe_Name || ""}
                            validationFunction={validateRecipeName}
                            style={{width: "100%"}}
                        />
                    </RowContainer>

                    <RowContainer style={{width: "100%", justifyContent: "space-between"}}>
                        <FormTextInput
                            placeholder="Time"
                            aria-label="recipe-time"
                            onChangeText={(text) => {setCurrentRecipe({...currentRecipe, Recipe_Time: text === "" ? undefined : Number.parseInt(text)})}}
                            defaultValue={currentRecipe.Recipe_Time?.toString() || ""}
                            inputMode="numeric"
                            validationFunction={validateRecipeTime}
                            style={{ width: "48.5%"}}
                        />
                        <RowContainer style={{ width: "48.5%", justifyContent: "center", alignItems: "center"}}>
                            <PressableComponent
                                aria-label="recipe-rating-pressable-1"
                                onPress={() => {setCurrentRecipe({...currentRecipe, Recipe_Rating: 1})}}
                                style={{width: "20%", padding: 0, margin: 0}}
                                >
                                    {
                                        currentRecipe.Recipe_Rating && currentRecipe.Recipe_Rating >= 1 ? 
                                        <StarFilledIcon size={24} color="black" aria-label="recipe-rating-filled-1" /> : 
                                        <StarOutlineIcon size={24} color="black" aria-label="recipe-rating-empty-1" />
                                    }
                            </PressableComponent>
                            <PressableComponent
                                aria-label="recipe-rating-pressable-2"
                                onPress={() => {setCurrentRecipe({...currentRecipe, Recipe_Rating: 2})}}
                                style={{width: "20%", padding: 0, margin: 0}}
                                >
                                    {
                                        currentRecipe.Recipe_Rating && currentRecipe.Recipe_Rating >= 2 ? 
                                        <StarFilledIcon size={24} color="black" aria-label="recipe-rating-filled-2" /> : 
                                        <StarOutlineIcon size={24} color="black" aria-label="recipe-rating-empty-2" />
                                    }
                            </PressableComponent>
                            <PressableComponent
                                aria-label="recipe-rating-pressable-3"
                                onPress={() => {setCurrentRecipe({...currentRecipe, Recipe_Rating: 3})}}
                                style={{width: "20%", padding: 0, margin: 0}}
                                >
                                    {
                                        currentRecipe.Recipe_Rating && currentRecipe.Recipe_Rating >= 3 ? 
                                        <StarFilledIcon size={24} color="black" aria-label="recipe-rating-filled-3" /> : 
                                        <StarOutlineIcon size={24} color="black" aria-label="recipe-rating-empty-3" />
                                    }
                            </PressableComponent>
                            <PressableComponent
                                aria-label="recipe-rating-pressable-4"
                                onPress={() => {setCurrentRecipe({...currentRecipe, Recipe_Rating: 4})}}
                                style={{width: "20%", padding: 0, margin: 0}}
                                >
                                    {
                                        currentRecipe.Recipe_Rating && currentRecipe.Recipe_Rating >= 4 ? 
                                        <StarFilledIcon size={24} color="black" aria-label="recipe-rating-filled-4" /> : 
                                        <StarOutlineIcon size={24} color="black" aria-label="recipe-rating-empty-4" />
                                    }
                            </PressableComponent>
                            <PressableComponent
                                aria-label="recipe-rating-pressable-5"
                                onPress={() => {setCurrentRecipe({...currentRecipe, Recipe_Rating: 5})}}
                                style={{width: "20%", padding: 0, margin: 0}}
                                >
                                    {
                                        currentRecipe.Recipe_Rating && currentRecipe.Recipe_Rating === 5 ? 
                                        <StarFilledIcon size={24} color="black" aria-label="recipe-rating-filled-5" /> : 
                                        <StarOutlineIcon size={24} color="black" aria-label="recipe-rating-empty-5" />
                                    }
                            </PressableComponent>
                        </RowContainer>
                    </RowContainer>

                    {currentRecipe.Recipe_Ingredients?.map((ingredient, index) => (
                        <RowContainer key={index} style={{width: "100%", justifyContent: "space-between"}}>
                            <FormTextInput
                                placeholder="Ingredient Name"
                                aria-label={`recipe-ingredient-name-${index}`}
                                onChangeText={(text) => {
                                    const newIngredients = [...currentRecipe.Recipe_Ingredients || []];
                                    newIngredients[index].Recipe_Ingredient_Name = text;
                                    setCurrentRecipe({...currentRecipe, Recipe_Ingredients: newIngredients});
                                }}
                                defaultValue={ingredient.Recipe_Ingredient_Name || ""}
                                validationFunction={validateRecipeIngredientName}
                                style={{width: "42%", height:57}}
                            />
                            <FormTextInput
                                placeholder="Ingredient Quantity"
                                aria-label={`recipe-ingredient-quantity-${index}`}
                                inputMode="numeric"
                                onChangeText={(text) => {
                                    const newIngredients = [...currentRecipe.Recipe_Ingredients || []];
                                    newIngredients[index].Recipe_Ingredient_Quantity = Number(text);
                                    setCurrentRecipe({...currentRecipe, Recipe_Ingredients: newIngredients});
                                }}
                                validationFunction={validateRecipeIngredientQuantity}
                                defaultValue={ingredient.Recipe_Ingredient_Quantity?.toString() || ""}
                                style={{width: "45%", height:57}}
                            />
                            <ButtonView 
                                onPress={() => deleteRecipeIngredient(index)}
                                aria-label={`recipe-ingredient-delete-${index}`}
                            >
                                <DeleteIcon />
                            </ButtonView>
                        </RowContainer>))
                    }

                    <RowContainer style={{alignContent: "center", justifyContent: "center", width: "100%", marginVertical: 10}}>
                        <ButtonView onPress={addNewRecipeIngredient} style={{flexGrow: 1}}>
                            <LabelText>Add Ingredient</LabelText>
                        </ButtonView>
                    </RowContainer>
                    
                    <RowContainer style={{width: "100%"}}>
                        <FormTextInput
                            placeholder="Enter recipe instructions..."
                            aria-label="recipe-instructions"
                            onChangeText={(text) => {setCurrentRecipe({...currentRecipe, Recipe_Instructions: text})}}
                            defaultValue={currentRecipe.Recipe_Instructions || ""}
                            style={{width: "100%", height: 100}}
                            validationFunction={validateRecipeInstructions}
                            multiline={true}
                            numberOfLines={5}
                        />
                    </RowContainer>
                </ScrollableContainer>
            </FadeComponent>
        </FadeComponent>
    )
}
