<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import Handsontable from 'handsontable/base';
  import { getLocale } from "$lib/paraglide/runtime.js";
  import {
    AutoColumnSize,
    Autofill,
    ContextMenu,
    CopyPaste,
    DropdownMenu,
    Filters,
    HiddenRows,
    registerPlugin,
  } from 'handsontable/plugins';
  import {
    CheckboxCellType,
    NumericCellType,
    registerCellType,
    PasswordCellType
  } from 'handsontable/cellTypes';
  registerCellType(CheckboxCellType);
  registerCellType(PasswordCellType);
  registerCellType(NumericCellType);
  registerPlugin(AutoColumnSize);
  registerPlugin(Autofill);
  registerPlugin(ContextMenu);
  registerPlugin(CopyPaste);
  registerPlugin(DropdownMenu);
  registerPlugin(Filters);
  registerPlugin(HiddenRows);
  import 'handsontable/dist/handsontable.full.min.css';

  let hotInstance: Handsontable;
  let container: Element | undefined = $state(undefined);

  let { data } = $props();
  // Sample data for the table
  const lang = getLocale();
  let sampledata = data.hotTableData[`data_${lang}`] as any[][];
  let headersdata = data.hotTableHeaders[`data_${lang}`] as string[];
  let colWidths = headersdata.map((column, index) => data.formatHeaders(column, index));

  let columns: Handsontable.ColumnSettings[] = data.columns;

  onMount(() => {
    // Initialize Handsontable
    if (container) {
      hotInstance = new Handsontable(container, {
        data: sampledata,
        colWidths,
        colHeaders: headersdata,
        columns,
        dropdownMenu: true,
        contextMenu: true,
        filters: true,
        columnSorting: true,
        // rowHeaders: true,
        manualRowMove: true,
        navigableHeaders: true,
        autoWrapRow: true,
        autoWrapCol: true,
        height: 400,
        licenseKey: "non-commercial-and-evaluation"
      });
    }
  });

  onDestroy(() => {
    if (hotInstance) {
      hotInstance.destroy();
    }
  });
</script>

<!-- Bind the container div to the 'container' variable -->
<div bind:this={container}></div>
