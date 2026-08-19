import React, { ReactElement } from 'react';
import { INPUT_BORDER_COLOR, GRAY, TEXT_COLOR_HINT } from '../appConstants';
import {
    Dimensions,
    KeyboardTypeOptions,
    TextInput,
    TextStyle
} from 'react-native';
import getPlatformFont from '../assets/fonts/getFontByPlatform';

export interface Props {
    onChangeText?: (text: string) => void;
    keyboardType: KeyboardTypeOptions;
    placeholder: string;
    initialText?: string;
    style?: TextStyle;
    multiline: boolean;
    secureTextEntry: boolean;
    autoCapitalize: string;
}

interface State {
    text: string;
}

const initialState: State = {
    text: ''
};

const defaultProps: Props = {
    keyboardType: 'default',
    placeholder: '',
    multiline: false,
    secureTextEntry: false,
    autoCapitalize: 'sentences'
};

class CustomInputField extends React.Component<Props, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;

    constructor(props: Props) {
        super(props);
        const { initialText } = props;
        this.state = {
            text: initialText || ''
        };
    }

    componentWillReceiveProps(nextProps: Readonly<Props>): void {
        const { initialText } = nextProps;
        initialText && this.setState({ text: initialText });
    }

    render(): ReactElement<any> {
        const { text } = this.state;
        const {
            keyboardType,
            placeholder,
            multiline,
            secureTextEntry,
            style,
            autoCapitalize
        } = this.props;

        return (
            <TextInput
                placeholder={placeholder}
                placeholderTextColor={TEXT_COLOR_HINT}
                keyboardType={keyboardType}
                autoCapitalize={autoCapitalize}
                value={text}
                multiline={multiline}
                secureTextEntry={secureTextEntry}
                style={[
                    // @ts-ignore
                    multiline ? styles.multilineInputField : styles.inputField,
                    style
                ]}
                onChangeText={this.onNameChange}
            />
        );
    }

    onNameChange = (text: string) => {
        const { onChangeText } = this.props;
        if (onChangeText) {
            onChangeText(text);
        }

        this.setState({ text });
    };
}

export default CustomInputField;

const { width } = Dimensions.get('window');
const styles = {
    inputField: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 16,
        color: GRAY,
        width: width - 48,
        height: 51,
        backgroundColor: 'white',
        borderRadius: 4,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: INPUT_BORDER_COLOR,
        marginTop: 8,
        textAlign: 'left'
    },
    multilineInputField: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 16,
        color: GRAY,
        width: width - 48,
        height: 116,
        backgroundColor: 'white',
        borderRadius: 4,
        paddingHorizontal: 12,
        borderWidth: 1,
        paddingTop: 15,
        borderColor: INPUT_BORDER_COLOR,
        textAlignVertical: 'top',
        marginTop: 8,
        textAlign: 'left'
    }
};
