"use strict";
// Static portfolio edition. Notes never leave the current browser.
const toolRuntime = {
  async loadNote() { return localStorage.getItem("demo.iphone4s.note.v1") || ""; },
  saveNote(text, status) {
    try {
      localStorage.setItem("demo.iphone4s.note.v1", text);
      status("saved");
    } catch { status("error"); }
  }
};
