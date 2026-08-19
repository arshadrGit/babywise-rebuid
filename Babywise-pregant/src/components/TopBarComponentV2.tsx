import { TouchableOpacity, View } from 'react-native';
import React from 'react';
import getImgByName from '../assets/imgs/getImgByName';
import FastImage from 'react-native-fast-image';
import { TOP_BAR_COMPONENT } from '../screens/registerScreens';
import { GRAY_2, LIGHT_GRAY, AVATAR_ENABLE_COLOR } from '../appConstants';
import { UserInterface } from '../network/data/UserInterface';
import { Text } from 'react-native-animatable';
import getPlatformFont from '../assets/fonts/getFontByPlatform';
import i18n from '../assets/localization/i18n';
const img = getImgByName('logo_no_bg');

export function TopBarComponentV2(props: any): JSX.Element {
    let profileBtn = null;
    let user: UserInterface = props.user;
    if (props.onProfilePress) {
        const placeholder = getImgByName('ic_profile_picture');
        let source = {};
        if (user.photoUrl) {
            source = {
                uri: user.photoUrl,
                priority: FastImage.priority.high
            };
        } else {
            source = placeholder;
        }
        profileBtn = (
            <View
                style={{
                    position: 'absolute',
                    right: 16
                }}>
                <TouchableOpacity
                    // eslint-disable-next-line react/jsx-sort-props
                    onPress={() => props.onProfilePress()}
                    // @ts-ignore
                    style={styles.imgBack}>
                    <FastImage
                        source={source}
                        style={[
                            styles.profileImg,
                            user.isMidwife && {
                                borderWidth: 4,
                                borderColor: props.isOnline
                                    ? AVATAR_ENABLE_COLOR
                                    : LIGHT_GRAY
                            }
                        ]}
                        resizeMode={FastImage.resizeMode.cover}
                    />
                </TouchableOpacity>
            </View>
        );
    }
    return (
        <View
            key={TOP_BAR_COMPONENT}
            // @ts-ignore
            style={styles.container}>
            {props.logo !== false && (
                <View style={styles.name}>
                    <FastImage
                        source={img}
                        // @ts-ignore
                        style={styles.img}
                        resizeMode={FastImage.resizeMode.stretch}
                    />
                    <Text style={styles.title}>
                        {i18n.t('Hello')} {user.name}
                    </Text>
                </View>
            )}
            {profileBtn}
        </View>
    );
}

const styles = {
    container: {
        flex: 1,
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        borderBottomWidth: 3,
        borderColor: '#eb92b2'
    },
    name: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'absolute',
        left: 16
    },
    title: {
        fontSize: 16,
        ...getPlatformFont('quicksand_bold')
    },
    img: {
        height: 35,
        width: 35,
        marginRight: 10,
        alignSelf: 'center'
    },
    profileImg: {
        height: 34,
        width: 34,
        borderRadius: 17,
        backgroundColor: GRAY_2,
        alignSelf: 'center',
        bottom: 5
    },
    imgBack: {
        height: 22,
        width: 40
    }
};
