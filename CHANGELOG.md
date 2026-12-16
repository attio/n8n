# Changelog

## 0.4.0 - 2026-12-16

- Move the Attio Trigger's optional fields (Attribute, Include Parent Record, Include List Entries, Include Linked Records and Members and Include Meeting) into Options. **Breaking for workflows that set any of them:** set them again under Options after updating.
- Move Include Parent Record on List Entry → Get Many into Options. **Breaking for workflows that turned it off:** turn it off again under Options after updating.
- Replace the Execute Once notice on Activity → Create with a hint on Linked Records (JSON).

## 0.3.0 - 2026-12-10

- Add a Search operation to Record, which searches one or more objects by text, as the workspace or as a workspace member.
- Add a Get List Entries operation to Record, which returns the entries a record has across every list.
- Add a Get Attribute Values operation to Record, which returns the values of one attribute on a record, with its past values when Show Historic is on.
- Add a README section on moving workflows over from the `@nodrel-dev/n8n-nodes-attio` community node.
- Use Basepoint in place of Acme in examples, including the default JSON filter for Record → Get Many.

## 0.2.0 - 2026-12-02

- Add an Update operation to List Entry, with a Multi-Select Write Mode option to add to or replace multi-select values.
- Add a File resource with a Connect Folder operation, which links a storage location to a record.

## 0.1.1 - 2026-11-17

- Restructure the README, which npm shows on the package page.
- State in the README the n8n version the nodes are tested with.
- Add an example workflow to import into n8n.
- Link each node's Docs to the README, list the nodes under Sales, and make them findable by searching for "crm".
- Include the MIT license file.
- List Attio Integrations Support as the package author.

## 0.1.0 - 2026-11-13

- First release, with the Attio node (records, list entries, notes, tasks and activities) and the Attio Trigger node.
