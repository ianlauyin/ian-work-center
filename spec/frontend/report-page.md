# Report page

- The page path is `/reports`. Each tab is a repo.
- A list shows each folder of the open repo with its `.html` files. A folder does not collapse.
- In the report tree, a node with a path is a file, and a node with an empty path is a folder.
- The page selects the newest report of a repo.
- The page reads the reports when the user opens it and again each 10 seconds while it is open, also after a failed read. The page has no Sync button. It does not save the reports.
- A read keeps the open repo and the open report when they still exist.
- When a read returns the same reports, the module keeps its data, so the tree is not drawn again.
