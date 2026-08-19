#import "RNNAppDelegate.h"
#import <UIKit/UIKit.h>
#import <PushKit/PushKit.h>

@interface AppDelegate : RNNAppDelegate <PKPushRegistryDelegate>

@property (strong, nonatomic) PKPushRegistry *pushRegistry;

@end
