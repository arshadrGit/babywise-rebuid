import React from 'react';
import { Image, TouchableOpacity, ImageBackground } from 'react-native';
import resolveAssetSource from 'react-native/Libraries/Image/resolveAssetSource';
import FastImage from 'react-native-fast-image';

export interface Props {
    background: boolean;
    width?: number | null;
    height?: number | null;
    maxWidth?: number | null;
    maxHeight?: number | null;
    onSize: (size: any) => any;
    onPress?: () => any;
    onLoad?: () => any;
    onLoadEnd?: () => any;
    style: any;
    source: any;
    resizeMode: FastImage.ResizeMode;
    key?: string;
    selectImg?: (img: { uri: string; width: number; height: number }) => void;
}

interface State {
    size: {
        width: number | null;
        height: number | null;
    };
}

const initialState: State = {
    size: {
        width: null,
        height: null
    }
};

export default class ScalableImage extends React.Component<Props, State> {
    mounted: boolean = false;
    readonly state: State = initialState;
    static defaultProps = {
        width: null,
        height: null,
        maxWidth: null,
        maxHeight: null,
        background: false,
        onSize: () => {}
    };
    componentDidMount() {
        this.mounted = true;
        this.onProps(this.props);
    }

    componentWillUnmount() {
        this.mounted = false;
    }

    componentWillReceiveProps(nextProps: Props) {
        this.onProps(nextProps);
    }

    onProps(props: any) {
        if (props.source.uri) {
            const source = props.source.uri;
            Image.getSize(
                source,
                (width, height) => this.adjustSize(width, height, props),
                console.log
            );
        } else {
            const source = resolveAssetSource(props.source);
            this.adjustSize(source.width, source.height, props);
        }
    }

    adjustSize(sourceWidth: number, sourceHeight: number, props: Props) {
        let { width, height, maxWidth, maxHeight, style } = props;

        let ratio = 1;
        width = width || style.width;
        if (width && height) {
            ratio = Math.min(width / sourceWidth, height / sourceHeight);
        } else if (width) {
            ratio = width / sourceWidth;
        } else if (height) {
            ratio = height / sourceHeight;
        }

        // Deprecated stuff. Added the PR by mistake. You should use only width and height props
        if (maxWidth && sourceWidth * ratio > maxWidth) {
            ratio = maxWidth / sourceWidth;
        }

        if (maxHeight && sourceHeight * ratio > maxHeight) {
            ratio = maxHeight / sourceHeight;
        }

        if (this.mounted) {
            this.setState(
                {
                    size: {
                        width: sourceWidth * ratio,
                        height: sourceHeight * ratio
                    }
                },
                () => this.props.onSize(this.state.size)
            );
        }
    }

    render() {
        const { background, style, selectImg, source } = this.props;
        const { size } = this.state;
        const ImageComponent: any = background ? ImageBackground : FastImage;
        if (size.height == null) {
            return null;
        }
        const image = (
            <ImageComponent
                {...this.props}
                style={[style, size, { width: null }]}
            />
        );

        if (!this.props.onPress) {
            return (
                <TouchableOpacity
                    onPress={() =>
                        selectImg &&
                        selectImg({
                            uri: source.uri,
                            width: size.width,
                            height: size.height
                        })
                    }>
                    {image}
                </TouchableOpacity>
            );
        }

        return (
            <TouchableOpacity onPress={this.props.onPress}>
                {image}
            </TouchableOpacity>
        );
    }
}
