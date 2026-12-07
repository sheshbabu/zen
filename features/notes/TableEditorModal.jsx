import { h, useState } from "../../assets/preact.esm.js"
import { ModalBackdrop, ModalContainer, ModalHeader, ModalContent, ModalFooter } from "../../commons/components/Modal.jsx";
import Button from "../../commons/components/Button.jsx";
import buildMarkdownTable from "../../commons/utils/buildMarkdownTable.js";
import parseMarkdownTable from "../../commons/utils/parseMarkdownTable.js";
import "./TableEditorModal.css";

const EMPTY_TABLE = [["", "", ""], ["", "", ""], ["", "", ""]];

export default function TableEditorModal({ isEditing = false, selectedText = "", beforeText = "", afterText = "", onConfirm, onCloseClick }) {
  const [table] = useState(function () {
    if (!isEditing) {
      return null;
    }

    return parseMarkdownTable(selectedText);
  });

  let initialRows = EMPTY_TABLE;
  let initialAlignments = EMPTY_TABLE[0].map(() => "none");

  if (table !== null) {
    initialRows = table.rows;
    initialAlignments = table.alignments;
  }

  const [rows, setRows] = useState(initialRows);
  const [alignments, setAlignments] = useState(initialAlignments);
  const [selectedCell, setSelectedCell] = useState(null);
  const [removalPreview, setRemovalPreview] = useState(null);

  let targetRowIndex = rows.length - 1;
  let targetColumnIndex = rows[0].length - 1;

  if (selectedCell !== null) {
    targetRowIndex = selectedCell.rowIndex;
    targetColumnIndex = selectedCell.columnIndex;
  }

  const canRemoveRow = rows.length > 1;
  const canRemoveColumn = rows[0].length > 1;

  function handleCellInput(rowIndex, columnIndex, value) {
    const nextRows = rows.map(row => row.slice());
    nextRows[rowIndex][columnIndex] = value;
    setRows(nextRows);
  }

  function handleCellFocus(rowIndex, columnIndex) {
    setSelectedCell({ rowIndex, columnIndex });
  }

  function handleAddRowClick() {
    const newRow = rows[0].map(() => "");
    setRows(rows.toSpliced(targetRowIndex + 1, 0, newRow));
  }

  function handleRemoveRowClick() {
    if (!canRemoveRow) {
      return;
    }

    const nextRows = rows.toSpliced(targetRowIndex, 1);
    setRows(nextRows);
    keepSelectedCellInside(nextRows);
  }

  function handleAddColumnClick() {
    setRows(rows.map(row => row.toSpliced(targetColumnIndex + 1, 0, "")));
    setAlignments(alignments.toSpliced(targetColumnIndex + 1, 0, "none"));
  }

  function handleRemoveColumnClick() {
    if (!canRemoveColumn) {
      return;
    }

    const nextRows = rows.map(row => row.toSpliced(targetColumnIndex, 1));
    setRows(nextRows);
    setAlignments(alignments.toSpliced(targetColumnIndex, 1));
    keepSelectedCellInside(nextRows);
  }

  // Removing the last row or column would leave the selection pointing past the table.
  function keepSelectedCellInside(nextRows) {
    if (selectedCell === null) {
      return;
    }

    const rowIndex = Math.min(selectedCell.rowIndex, nextRows.length - 1);
    const columnIndex = Math.min(selectedCell.columnIndex, nextRows[0].length - 1);
    setSelectedCell({ rowIndex, columnIndex });
  }

  function getCellClassName(rowIndex, columnIndex) {
    const isSelected = selectedCell !== null && selectedCell.rowIndex === rowIndex && selectedCell.columnIndex === columnIndex;
    const isRowRemoving = removalPreview === "row" && canRemoveRow && rowIndex === targetRowIndex;
    const isColumnRemoving = removalPreview === "column" && canRemoveColumn && columnIndex === targetColumnIndex;

    return `${isSelected ? "is-selected" : ""} ${isRowRemoving || isColumnRemoving ? "is-removing" : ""}`;
  }

  function handleConfirmClick() {
    const tableMarkdown = buildMarkdownTable(rows, alignments);
    onConfirm(getPadding(beforeText, true) + tableMarkdown + getPadding(afterText, false));
  }

  // Tables need a blank line on either side, otherwise markdown-it treats the
  // rows as a continuation of the surrounding paragraph and skips the table
  function getPadding(text, isBefore) {
    let hasBlankLine = text.startsWith("\n\n");
    let hasNewline = text.startsWith("\n");

    if (isBefore) {
      hasBlankLine = text.endsWith("\n\n");
      hasNewline = text.endsWith("\n");
    }

    if (text === "" || hasBlankLine) {
      return "";
    }

    if (hasNewline) {
      return "\n";
    }

    return "\n\n";
  }

  const headerCells = rows[0].map((cell, columnIndex) => (
    <th key={columnIndex} className={getCellClassName(0, columnIndex)}>
      <input type="text" value={cell} onFocus={() => handleCellFocus(0, columnIndex)} onInput={e => handleCellInput(0, columnIndex, e.target.value)} />
    </th>
  ));

  const bodyRows = rows.slice(1).map((row, index) => {
    const rowIndex = index + 1;
    const cells = row.map((cell, columnIndex) => (
      <td key={columnIndex} className={getCellClassName(rowIndex, columnIndex)}>
        <input type="text" value={cell} onFocus={() => handleCellFocus(rowIndex, columnIndex)} onInput={e => handleCellInput(rowIndex, columnIndex, e.target.value)} />
      </td>
    ));

    return <tr key={rowIndex}>{cells}</tr>;
  });

  let title = "Insert Table";
  let confirmLabel = "Insert";

  if (isEditing) {
    title = "Edit Table";
    confirmLabel = "Update";
  }

  if (isEditing && table === null) {
    return (
      <ModalBackdrop onClose={onCloseClick}>
        <ModalContainer className="table-editor-modal">
          <ModalHeader title={title} onClose={onCloseClick} />
          <ModalContent>
            <p className="modal-description">Select a whole table to edit it.</p>
          </ModalContent>
          <ModalFooter isRightAligned>
            <Button onClick={onCloseClick}>Close</Button>
          </ModalFooter>
        </ModalContainer>
      </ModalBackdrop>
    );
  }

  return (
    <ModalBackdrop onClose={onCloseClick}>
      <ModalContainer className="table-editor-modal">
        <ModalHeader title={title} onClose={onCloseClick} />
        <ModalContent>
          <div className="table-editor-actions">
            <Button variant="ghost" onClick={handleAddRowClick}>Add Row</Button>
            <Button variant="ghost" onClick={handleAddColumnClick}>Add Column</Button>
            <Button variant="ghost" onClick={handleRemoveRowClick} onMouseEnter={() => setRemovalPreview("row")} onMouseLeave={() => setRemovalPreview(null)} isDisabled={!canRemoveRow}>Remove Row</Button>
            <Button variant="ghost" onClick={handleRemoveColumnClick} onMouseEnter={() => setRemovalPreview("column")} onMouseLeave={() => setRemovalPreview(null)} isDisabled={!canRemoveColumn}>Remove Column</Button>
          </div>
          <div className="table-editor-grid">
            <table>
              <thead>
                <tr>{headerCells}</tr>
              </thead>
              <tbody>{bodyRows}</tbody>
            </table>
          </div>
        </ModalContent>
        <ModalFooter isRightAligned>
          <Button onClick={onCloseClick}>Cancel</Button>
          <Button variant="primary" onClick={handleConfirmClick}>{confirmLabel}</Button>
        </ModalFooter>
      </ModalContainer>
    </ModalBackdrop>
  );
}
