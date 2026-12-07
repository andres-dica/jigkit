import QtQuick
import qs.Commons
import qs.Commons as Commons
import qs.Ui

// Jigkit's bar launcher: one icon that opens the overlay, the same thing
// Super+Ctrl+U does.
BarWidget {
  id: root
  moduleName: "io.github.andres-dica.jigkit"
  implicitWidth: button.implicitWidth
  implicitHeight: button.implicitHeight

  Commons.Translations { id: strings; directory: Qt.resolvedUrl("i18n") }

  WidgetButton {
    id: button
    anchors.fill: parent
    bar: root.bar
    text: "\u{F0EBE}" // md-ruler_square_compass
    tooltipText: strings.t("bar.tooltip")
    onPressed: function(mouseButton) {
      if (root.bar) root.bar.run("omarchy-shell shell toggle io.github.andres-dica.jigkit")
    }
  }
}
