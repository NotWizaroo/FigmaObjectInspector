# Figma Object Inspector

A Figma plugin that displays all available properties of Figma objects, with a focus on internal parameters like IDs, overrides, and component properties.

## Features

- Shows all properties of selected nodes
- Displays document, page, and selected object properties simultaneously
- Highlights internal parameters like node IDs, parent relationships, and component properties
- Real-time updates when selection changes
- Detailed information about component overrides and instance properties

## Properties Displayed

This plugin shows various types of properties for Figma nodes:

### Common Node Properties
- **ID**: Unique identifier for each node (e.g., "1:3")
- **Name**: Name of the layer as it appears in the layers panel
- **Type**: Type of the node (e.g., DOCUMENT, PAGE, FRAME, INSTANCE, etc.)
- **Parent info**: ID, name, and type of parent node
- **Visibility**: Whether the node is visible
- **Lock status**: Whether the node is locked

### Component/Instance Properties
- **Main Component**: For instances, shows the component it's based on
- **Overrides**: List of all overrides applied to instances
- **Component Properties**: Component property values and definitions
- **Scale Factor**: The scale factor applied to instances

### Geometry Properties
- **Position**: X, Y coordinates
- **Dimensions**: Width, height
- **Fills and Strokes**: Count and details of fills and strokes applied

### Plugin Data
- **Plugin Data Keys**: All private plugin data keys stored on the node
- **Shared Plugin Data Keys**: All shared plugin data keys stored on the node

### Special Properties
- **Children Count**: Number of child nodes for containers
- **Text Properties**: Character count, font size, alignment for text nodes
- **Prototype Properties**: Reaction count for prototype functionality

## How to Use

1. Select one or more objects in your Figma document
2. Run the plugin to see all properties of the selected objects
3. The plugin automatically updates when you change your selection
4. The UI shows document properties, current page properties, and selected object properties

## Technical Details

- **Manifest API**: 1.0.0
- **Document Access**: dynamic-page (allows access to entire document)
- **Editor Type**: Figma only

The plugin leverages the Figma Plugin API to access all node properties and provides a comprehensive view of the internal structure of Figma files.