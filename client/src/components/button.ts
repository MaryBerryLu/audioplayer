interface ButtonOptions {
    text: string;
    onClick: () => void;
    parent?: HTMLElement;          
    className?: string;           
    styles?: Partial<CSSStyleDeclaration>; 
    disabled?: boolean;
    type?: 'button' | 'submit';   
}

export function createButton(options: ButtonOptions): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = options.type ?? 'button';
    button.className = 'button' + (options.className ? ` ${options.className}` : '');
    button.textContent = options.text;

    if (options.disabled) {
        button.disabled = true;
    }

    if (options.styles) {
        Object.assign(button.style, options.styles);
    }

    button.addEventListener('click', options.onClick);

    options.parent?.appendChild(button);
    return button;
}
