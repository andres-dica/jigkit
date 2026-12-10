import Quickshell
import Quickshell.Io
import Quickshell.Wayland
import QtQuick
import qs.Commons
import qs.Commons as Commons
import qs.Ui
import "../src/engine/answer.mjs" as Engine
import "../src/overlay/view.mjs" as View

// Jigkit's overlay: type a Query, see every Result, copy one.
//
// Super+Ctrl+U summons it (`omarchy-shell shell toggle
// io.github.andres-dica.jigkit`). The engine in ../src does all the work;
// this file draws what View.rows() returns and maps keys:
//   ↑ ↓               choose a Result
//   Enter             copy the number          (then close)
//   Shift+Enter       copy number and unit     (then close)
//   Ctrl+Shift+Enter  copy full precision      (then close)
//   Tab               cycle Notation (back to auto on a new Query)
//   Ctrl+R            cycle Region, remembered between sessions
//   Esc               clear the Query, then close
Item {
  id: root

  // Injected by the shell's plugin loader.
  property var shell: null
  property var manifest: null
  readonly property string pluginId: (manifest && manifest.id) || "io.github.andres-dica.jigkit"

  readonly property string stateDir: (Quickshell.env("XDG_STATE_HOME") || (Quickshell.env("HOME") + "/.local/state")) + "/jigkit"

  // ---------------------------------------------------------------- state

  property bool opened: false
  property string query: ""
  property string notation: "auto"
  property string region: View.startingRegion({
    LC_ALL: Quickshell.env("LC_ALL") || "",
    LC_MEASUREMENT: Quickshell.env("LC_MEASUREMENT") || "",
    LANG: Quickshell.env("LANG") || ""
  })
  property int selectedIndex: 0

  readonly property var scope: Engine.readScope(query)
  readonly property var results: {
    try {
      return Engine.answer(query, { notation: root.notation, region: root.region })
    } catch (e) {
      console.warn("jigkit:", e)
      return []
    }
  }
  readonly property var shownRows: View.rows(results)

  // A new Query starts again from auto Notation (decided 2026-12-06).
  onQueryChanged: {
    notation = "auto"
    selectedIndex = 0
  }
  onResultsChanged: if (selectedIndex >= results.length) selectedIndex = Math.max(0, results.length - 1)

  // ---------------------------------------------------------------- look

  // The [menu] surface tokens, as the emoji and clipboard pickers use, so
  // themes that style the menu style this too.
  readonly property color background: Commons.Color.menu.background
  readonly property color foreground: Commons.Color.menu.text
  readonly property color scrim: Commons.Color.menu.scrim
  readonly property color selectedBackground: Commons.Color.menu.selectedBackground
  readonly property color accent: Commons.Color.menu.selectedText
  readonly property var borderSpec: Border.surfaceSpec("menu", "border", Commons.Color.menu.border, Math.max(1, Style.space(2)))
  readonly property int cornerRadius: Style.cornerRadius
  readonly property string fontFamily: Style.font.menuFamily
  readonly property int contentMargin: Style.spacing.panelPadding
  readonly property int contentSpacing: Style.spacing.md
  readonly property int headerHeight: Math.max(Style.space(34), Style.font.title + Style.spacing.controlPaddingY * 2)
  readonly property int cardWidth: Math.min(Style.space(560), panel.width - Style.gapsOut * 2)
  readonly property int cardHeight: Math.min(Style.space(480), panel.height - Style.gapsOut * 2)

  Commons.Translations { id: strings; directory: Qt.resolvedUrl("i18n") }

  // ------------------------------------------------------------ lifecycle

  function open(payloadJson) {
    root.opened = true
    root.query = ""
    root.notation = "auto"
    root.selectedIndex = 0
    input.text = ""
    Qt.callLater(function() { input.forceActiveFocus() })
  }

  function close() {
    root.opened = false
  }

  function dismiss() {
    root.close()
    if (root.shell && typeof root.shell.hide === "function") root.shell.hide(root.pluginId)
  }

  function toggle() {
    if (root.opened) root.dismiss()
    else root.open("{}")
  }

  // --------------------------------------------------------------- actions

  function moveSelection(delta) {
    var count = root.results.length
    if (count === 0) return
    root.selectedIndex = (root.selectedIndex + delta + count) % count
    list.positionViewAtIndex(root.selectedIndex, ListView.Contain)
  }

  function copySelected(modifiers) {
    var result = root.results[root.selectedIndex]
    if (!result) return
    copyProc.payload = View.copyFor(result, {
      shift: (modifiers & Qt.ShiftModifier) !== 0,
      ctrl: (modifiers & Qt.ControlModifier) !== 0
    })
    copyProc.stdinEnabled = true
    copyProc.running = true
    root.dismiss()
  }

  function cycleRegion() {
    root.region = View.nextRegion(root.region)
    stateFile.setText(JSON.stringify({ version: 1, region: root.region }, null, 2) + "\n")
  }

  function handleKey(event) {
    var ctrl = (event.modifiers & Qt.ControlModifier) !== 0
    if (event.key === Qt.Key_Escape) {
      if (root.query !== "") input.text = ""
      else root.dismiss()
    } else if (event.key === Qt.Key_Return || event.key === Qt.Key_Enter) {
      root.copySelected(event.modifiers)
    } else if (event.key === Qt.Key_Up) {
      root.moveSelection(-1)
    } else if (event.key === Qt.Key_Down) {
      root.moveSelection(1)
    } else if (event.key === Qt.Key_Tab || event.key === Qt.Key_Backtab) {
      root.notation = View.nextNotation(root.notation)
    } else if (ctrl && event.key === Qt.Key_R) {
      root.cycleRegion()
    } else {
      return false
    }
    return true
  }

  // The remembered Region; without a state file the locale's stays.
  function loadState(raw) {
    try {
      var saved = JSON.parse(raw)
      if (saved && ["us", "uk", "metric"].indexOf(saved.region) >= 0) root.region = saved.region
    } catch (e) {}
  }

  Component.onCompleted: Quickshell.execDetached(["mkdir", "-p", root.stateDir])

  FileView {
    id: stateFile
    path: root.stateDir + "/state.json"
    atomicWrites: true
    printErrors: false
    onLoaded: root.loadState(text())
  }

  // wl-copy reads the text on stdin, so it never appears on a command line.
  Process {
    id: copyProc
    property string payload: ""
    command: ["wl-copy", "--type", "text/plain"]
    stdinEnabled: false
    onStarted: {
      write(payload)
      payload = ""
      stdinEnabled = false
    }
  }

  // ---------------------------------------------------------------- window

  OverlayWindow {
    id: panel
    shown: root.opened
    WlrLayershell.namespace: "jigkit"

    Rectangle { anchors.fill: parent; color: root.scrim }
    MouseArea { anchors.fill: parent; onClicked: root.dismiss() }

    BorderSurface {
      id: card
      width: root.cardWidth
      height: root.cardHeight
      radius: root.cornerRadius
      anchors.centerIn: parent
      color: root.background
      borderSpec: root.borderSpec
      padding: root.contentMargin

      MouseArea { anchors.fill: parent; onClicked: {} }

      Item {
        id: keyCatcher
        Keys.onPressed: function(event) { if (root.handleKey(event)) event.accepted = true }
      }

      Column {
        anchors.fill: parent
        anchors.topMargin: card.contentTopInset
        anchors.rightMargin: card.contentRightInset
        anchors.bottomMargin: card.contentBottomInset
        anchors.leftMargin: card.contentLeftInset
        spacing: root.contentSpacing

        // ----------------------------------------------------- the Query
        Item {
          width: parent.width
          height: root.headerHeight

          TextInput {
            id: input
            anchors.fill: parent
            verticalAlignment: TextInput.AlignVCenter
            focus: true
            clip: true
            color: root.foreground
            selectionColor: root.selectedBackground
            font.family: root.fontFamily
            font.pixelSize: Style.font.heading
            // Our keys first; anything they don't take is typed here.
            Keys.priority: Keys.BeforeItem
            Keys.forwardTo: [keyCatcher]
            onTextChanged: root.query = text
          }

          Text {
            textFormat: Text.PlainText
            anchors.fill: parent
            verticalAlignment: Text.AlignVCenter
            visible: input.text === ""
            text: strings.t("placeholder")
            color: root.foreground
            opacity: 0.45
            font.family: root.fontFamily
            font.pixelSize: Style.font.heading
            elide: Text.ElideRight
          }
        }

        Rectangle { width: parent.width; height: 1; color: root.foreground; opacity: 0.12 }

        // --------------------------------------------------- the Results
        Item {
          width: parent.width
          height: parent.height - root.headerHeight - footer.height - 2 - root.contentSpacing * 4

          ListView {
            id: list
            anchors.fill: parent
            clip: true
            model: root.shownRows
            spacing: Style.spacing.xs
            boundsBehavior: Flickable.StopAtBounds

            delegate: Rectangle {
              id: row
              required property int index
              required property var modelData
              readonly property var result: modelData.result
              readonly property bool selected: index === root.selectedIndex

              width: list.width
              height: rowColumn.implicitHeight + Style.spacing.md * 2
              radius: root.cornerRadius
              color: selected ? root.selectedBackground : "transparent"

              Column {
                id: rowColumn
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.verticalCenter: parent.verticalCenter
                anchors.leftMargin: Style.spacing.rowPaddingX
                anchors.rightMargin: Style.spacing.rowPaddingX
                spacing: Style.spacing.xxs

                // The answer, and which reading it is.
                Item {
                  width: parent.width
                  height: answerText.implicitHeight

                  Text {
                    id: answerText
                    textFormat: Text.PlainText
                    anchors.left: parent.left
                    anchors.right: readingText.left
                    anchors.rightMargin: Style.spacing.lg
                    // Feet-inches carry their ' and " in the number, with no unit.
                    text: row.result.unit ? row.result.shown + " " + row.result.unit : row.result.shown
                    color: row.selected ? root.accent : root.foreground
                    font.family: root.fontFamily
                    font.pixelSize: Style.font.title
                    font.bold: row.selected
                    elide: Text.ElideRight
                  }

                  Text {
                    id: readingText
                    textFormat: Text.PlainText
                    anchors.right: parent.right
                    anchors.verticalCenter: answerText.verticalCenter
                    text: [row.modelData.reading,
                           row.modelData.temperature ? strings.t("temperature." + row.modelData.temperature) : ""]
                          .filter(function(part) { return part !== "" }).join(" · ")
                    color: root.foreground
                    opacity: 0.6
                    font.family: root.fontFamily
                    font.pixelSize: Style.font.bodySmall
                  }
                }

                // The fraction bracket, for inches.
                Text {
                  textFormat: Text.PlainText
                  visible: !!row.result.fraction
                  width: parent.width
                  text: !row.result.fraction ? ""
                    : row.result.fraction.exact ? strings.t("fraction.exact").arg(row.result.fraction.exact)
                    : strings.t("fraction.between").arg(row.result.fraction.below).arg(row.result.fraction.above)
                  color: root.foreground
                  opacity: 0.75
                  font.family: root.fontFamily
                  font.pixelSize: Style.font.body
                  elide: Text.ElideRight
                }

                // The Working, on every row.
                Text {
                  textFormat: Text.PlainText
                  width: parent.width
                  text: row.result.working || ""
                  visible: text !== ""
                  color: root.foreground
                  opacity: 0.55
                  font.family: root.fontFamily
                  font.pixelSize: Style.font.body
                  elide: Text.ElideRight
                }
              }

              MouseArea {
                anchors.fill: parent
                cursorShape: Qt.PointingHandCursor
                onClicked: {
                  root.selectedIndex = row.index
                  root.copySelected(Qt.NoModifier)
                }
              }
            }
          }

          // Nothing to show: a hint, an unknown Scope, or no answer.
          Text {
            textFormat: Text.PlainText
            anchors.centerIn: parent
            width: parent.width - root.contentMargin * 2
            visible: root.results.length === 0
            horizontalAlignment: Text.AlignHCenter
            wrapMode: Text.WordWrap
            text: root.query.trim() === "" ? strings.t("hint")
              : root.scope && root.scope.converter === null ? strings.t("unknownScope").arg(root.scope.name)
              : strings.t("noAnswer").arg(root.query.trim())
            color: root.foreground
            opacity: 0.6
            font.family: root.fontFamily
            font.pixelSize: Style.font.title
          }
        }

        Rectangle { width: parent.width; height: 1; color: root.foreground; opacity: 0.12 }

        // ------------------------------------------------------ the footer
        Item {
          id: footer
          width: parent.width
          height: footerKeys.implicitHeight

          Text {
            id: footerKeys
            textFormat: Text.PlainText
            anchors.left: parent.left
            anchors.right: footerState.left
            anchors.rightMargin: Style.spacing.lg
            text: strings.t("footer.keys")
            color: root.foreground
            opacity: 0.55
            font.family: root.fontFamily
            font.pixelSize: Style.font.caption
            elide: Text.ElideRight
          }

          Text {
            id: footerState
            textFormat: Text.PlainText
            anchors.right: parent.right
            text: strings.t("footer.state")
              .arg(strings.t("notation." + root.notation))
              .arg(strings.t("region." + root.region))
            color: root.foreground
            opacity: 0.8
            font.family: root.fontFamily
            font.pixelSize: Style.font.caption
          }
        }
      }
    }
  }
}
