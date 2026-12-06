export default [
    {
        files: ["index.js", "commons/**/*.{js,jsx}", "features/**/*.{js,jsx}"],
        ignores: ["**/*.test.js"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            parserOptions: { ecmaFeatures: { jsx: true } }
        },
        rules: {
            "no-restricted-syntax": ["error",
                {
                    selector: "VariableDeclarator > :matches(ArrowFunctionExpression, FunctionExpression)",
                    message: "Declare named functions with the function keyword. Arrow functions are only for inline callbacks."
                },
                {
                    selector: ":matches(ClassDeclaration, ClassExpression)[superClass]",
                    message: "Write components as functions with hooks, not classes."
                },
                {
                    selector: ":matches(JSXElement, JSXFragment) > JSXExpressionContainer > LogicalExpression[operator='&&']",
                    message: "Build conditional content with if/else before the return, not && inside JSX."
                },
                {
                    selector: ":matches(JSXElement, JSXFragment) > JSXExpressionContainer > CallExpression[callee.property.name='map']",
                    message: "Build the list in a variable before the return, not with .map() inside JSX."
                }
            ],
            "no-restricted-globals": ["error",
                { name: "fetch", message: "Call the API through a named method in commons/http/ApiClient.js." }
            ]
        }
    },
    {
        files: ["commons/http/ApiClient.js"],
        rules: { "no-restricted-globals": "off" }
    }
];
