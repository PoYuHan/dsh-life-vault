window.__ModuleLoader__.load({
  id: '@local/dsh-life-vault',
  factory(require) {
    const React = require('react');
    void React;
    return {
      inject: ['slots'],
      apply(ctx) {
        // TODO: register the vault UI into a page or sidebar slot, for example:
        // ctx.slots.inject('<slot-key>', () => ctx.slots.register({
        //   name: '<slot-key>', id: 'dsh-life-vault', order: 50,
        // }, VaultPanel));
      },
    };
  },
});
