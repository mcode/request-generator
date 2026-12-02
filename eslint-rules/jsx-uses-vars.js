module.exports = {
  meta: {
    type: 'problem',
    schema: []
  },

  create(context) {
    return {
      JSXOpeningElement(node) {
        let tag = node.name;
        if (tag.type === 'JSXIdentifier' && /^[a-z]/.test(tag.name)) return;

        while (tag.type === 'JSXMemberExpression') tag = tag.object;
        if (tag.type === 'JSXIdentifier' && tag.name !== 'this') {
          context.markVariableAsUsed(tag.name);
        }
      }
    };
  }
};
