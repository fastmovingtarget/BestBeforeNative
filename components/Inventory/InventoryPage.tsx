//2026-12-14 : Handling for hardware back presses
//2026-09-21 : Pruned imports, added ariaLabel to PageView
//2026-08-11 : Added LoadingBar
//2026-07-16 : Added function description
//2026-07-01 : Moving Add button to Search bar
//2026-06-30 : Icon for Add Inventory Item
//2026-06-10 : Style format no longer used
//2026-06-01 : FadeComponent with removal
//2025-11-21 : Moving common UI elements into their own folder
//2025-11-19 : Renamed "Ingredient(s)" to "Inventory(_Items)"
//2025-10-28 : Removing extraneous import

import { useState } from "react";
import InventorySearch from "./InventorySearch/InventorySearch";
import InventoryList from "./InventoryList/InventoryList";
import InventoryItemForm from "./InventoryItemForm/InventoryItemForm";
import { PageView } from "@/ui/BestBeforeUI";
import LoadingBar from "@/ui/LoadingBar";
import { useInventory } from "@/Contexts/Inventory/InventoryDataProvider";
import { UpdateState, SyncState } from "@/Types/DataLoadingState";
import { useBackHandler } from '@react-native-community/hooks';

/**
 * InventoryPage component
 * @returns The main inventory page, which includes a search bar, a list of inventory items, and a form for adding or editing inventory items
 */
export default function InventoryPage() {
    const [isFormVisible, setIsFormVisible] = useState(false);
    
    // Handle back button press: at the page level when nothing is active, back button should do nothing
    useBackHandler(() => {
        if (!isFormVisible) {
            return true;
        }
        return false;
    });

    const {inventoryDataState} = useInventory();

    return (
        <PageView ariaLabel="Inventory Page">
            <LoadingBar isLoading={inventoryDataState === UpdateState.Loading || inventoryDataState === SyncState.Loading}/>
            <InventorySearch setIsFormVisible={setIsFormVisible} />
            {
                isFormVisible && /* If the form is visible, render the InventoryItemForm component */
                <InventoryItemForm onCancel={() => setIsFormVisible(false)} isFormVisible={isFormVisible} />
            }
            <InventoryList onEdit={() => setIsFormVisible(false)} />
        </PageView>
    );
}