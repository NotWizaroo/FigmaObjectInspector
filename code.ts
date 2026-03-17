// Figma Object Inspector - Main Code

figma.showUI(__html__, { width: 860, height: 680 });

// Function to collect all node properties
function collectNodeProperties(node) {
  const properties = {};

  // Basic node properties
  properties.id = node.id;
  properties.name = node.name;
  properties.type = node.type;
  properties.removed = node.removed;

  // Parent information
  if (node.parent) {
    properties.parentId = node.parent.id;
    properties.parentName = node.parent.name;
    properties.parentType = node.parent.type;
  } else {
    properties.parentId = null;
    properties.parentName = null;
    properties.parentType = null;
  }

  // Plugin data
  properties.pluginDataKeys = node.getPluginDataKeys();
  properties.sharedPluginDataKeys = node.getSharedPluginDataKeys ? node.getSharedPluginDataKeys('namespace') : [];

  // Document node specific properties
  if (node.type === 'DOCUMENT') {
    properties.childrenCount = node.children ? node.children.length : 0;
    properties.documentColorProfile = node.documentColorProfile;
  }

  // Page node specific properties
  if (node.type === 'PAGE') {
    properties.childrenCount = node.children ? node.children.length : 0;
    properties.isCurrentPage = node.id === figma.currentPage.id;
  }

  // Frame/Group node specific properties
  if (node.type === 'FRAME' || node.type === 'GROUP') {
    if (node.children) {
      properties.childrenCount = node.children.length;
    }
    properties.layoutMode = node.layoutMode;
    properties.clipsContent = node.clipsContent;
    properties.expanded = node.expanded;
  }

  // Component node specific properties
  if (node.type === 'COMPONENT') {
    properties.description = node.description;
    properties.remote = node.remote;
    if (node.key) {
      properties.key = node.key;
    }
    // Property definitions
    try {
      properties.componentPropertyDefinitions = Object.entries(node.componentPropertyDefinitions || {})
        .map(([k, def]: [string, any]) => ({
          key: k.replace(/#\d+$/, ''),
          type: def.type,
          defaultValue: def.defaultValue,
          variantOptions: def.variantOptions || [],
          preferredValues: def.preferredValues || []
        }));
    } catch (_) {
      properties.componentPropertyDefinitions = [];
    }
  }

  // Instance node specific properties
  if (node.type === 'INSTANCE') {
    if (node.mainComponent) {
      properties.mainComponentId = node.mainComponent.id;
      properties.mainComponentName = node.mainComponent.name;

      // Component set info (for variant components)
      const parent = node.mainComponent.parent;
      if (parent && parent.type === 'COMPONENT_SET') {
        properties.componentSetId = parent.id;
        properties.componentSetName = parent.name;
        properties.currentVariant = node.mainComponent.name;
      }
    }

    // Enriched overrides: resolve node IDs to names/types/parent
    const rawOverrides = node.overrides || [];
    properties.overridesEnriched = rawOverrides.map(override => {
      try {
        const overrideNode = figma.getNodeById(override.id);
        return {
          id: override.id,
          name: overrideNode ? overrideNode.name : '(not found)',
          type: overrideNode ? overrideNode.type : 'UNKNOWN',
          // parentName = immediate container name (for nested overrides context)
          parentName: (overrideNode && overrideNode.parent && overrideNode.parent.id !== node.id)
            ? overrideNode.parent.name : null,
          overriddenFields: override.overriddenFields,
          resolved: !!overrideNode
        };
      } catch (_) {
        return {
          id: override.id,
          name: '(error resolving)',
          type: 'UNKNOWN',
          parentName: null,
          overriddenFields: override.overriddenFields,
          resolved: false
        };
      }
    });

    // Formatted component properties (strip Figma's internal #N suffixes from keys)
    try {
      properties.componentPropertiesFormatted = Object.entries(node.componentProperties || {})
        .map(([k, v]: [string, any]) => ({
          key: k.replace(/#\d+$/, ''),
          value: v.value,
          type: v.type
        }));
    } catch (_) {
      properties.componentPropertiesFormatted = [];
    }

    properties.isExposedInstance = node.isExposedInstance;
    properties.scaleFactor = node.scaleFactor;
  }

  // Text node specific properties
  if (node.type === 'TEXT') {
    properties.characters = node.characters;
    properties.fontSize = node.fontSize;
    properties.textAlignHorizontal = node.textAlignHorizontal;
    properties.textAlignVertical = node.textAlignVertical;
  }

  // Geometry node specific properties
  if ('fills' in node) {
    properties.fillCount = Array.isArray(node.fills) ? node.fills.length : 0;
  }
  if ('strokes' in node) {
    properties.strokeCount = Array.isArray(node.strokes) ? node.strokes.length : 0;
  }

  // Position and size properties
  if ('x' in node && 'y' in node) {
    properties.x = node.x;
    properties.y = node.y;
  }
  if ('width' in node && 'height' in node) {
    properties.width = node.width;
    properties.height = node.height;
  }

  // Visibility and locking
  if ('visible' in node) {
    properties.visible = node.visible;
  }
  if ('locked' in node) {
    properties.locked = node.locked;
  }

  // Prototype properties
  if ('reactions' in node) {
    properties.reactionCount = Array.isArray(node.reactions) ? node.reactions.length : 0;
  }

  return properties;
}

// Function to get all selected nodes' properties
function getSelectedNodesProperties() {
  const nodes = figma.currentPage.selection;
  const allProperties = [];

  for (const node of nodes) {
    const nodeProps = collectNodeProperties(node);
    allProperties.push(
      Object.assign({}, nodeProps, {
        selected: true,
        description: `Selected ${node.type} node`
      })
    );
  }

  // Also add the current page properties
  const currentPageProps = collectNodeProperties(figma.currentPage);
  allProperties.push(
    Object.assign({}, currentPageProps, {
      selected: false,
      description: 'Current page'
    })
  );

  // Add document properties
  const documentProps = collectNodeProperties(figma.root);
  allProperties.push(
    Object.assign({}, documentProps, {
      selected: false,
      description: 'Document root'
    })
  );

  return allProperties;
}

// Send data to UI when requested
figma.ui.onmessage = (msg) => {
  if (msg.type === 'get-node-properties') {
    const properties = getSelectedNodesProperties();
    figma.ui.postMessage({
      type: 'node-properties',
      data: properties
    });
  }

  if (msg.type === 'close') {
    figma.closePlugin();
  }
};

// Update properties when selection changes
figma.on('selectionchange', () => {
  const properties = getSelectedNodesProperties();
  figma.ui.postMessage({
    type: 'node-properties',
    data: properties
  });
});

// Initial data send
const initialProperties = getSelectedNodesProperties();
figma.ui.postMessage({
  type: 'node-properties',
  data: initialProperties
});
